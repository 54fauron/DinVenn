begin;
-- Firebase bekrefter telefon; eksisterende Supabase UUID-er og RLS beholdes.
-- Innloggingen aktiveres separat etter at Edge Function og nettleser er testet.
set search_path = public, extensions;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.phone_auth_settings (
  id boolean primary key default true check (id),
  required_for_claim boolean not null default false
);
insert into private.phone_auth_settings default values;
revoke all on private.phone_auth_settings from public, anon, authenticated;

-- Identitetskoblingen er privat; Supabase sin beskyttede auth.users endres ikke.
create table private.firebase_identities (
  user_id uuid primary key references auth.users(id) on delete cascade,
  project text not null default 'din-venn' check (project = 'din-venn'),
  uid text not null check (length(uid) between 1 and 128),
  phone text not null unique check (phone ~ '^\+47[0-9]{8}$'),
  created_at timestamptz not null default now(),
  unique(project, uid)
);
revoke all on private.firebase_identities from public, anon, authenticated;
create function public.firebase_account_id(p_project text, p_uid text)
returns uuid language sql stable security definer set search_path = '' as $$
  -- Fallback gjenopptar konto-oppretting dersom nettverket brøt mellom oppretting og kobling.
  select coalesce(
    (select user_id from private.firebase_identities where project=p_project and uid=p_uid),
    (select id from auth.users where raw_app_meta_data -> 'dinvenn_firebase' ->> 'project'=p_project
      and raw_app_meta_data -> 'dinvenn_firebase' ->> 'uid'=p_uid limit 1)
  );
$$;
revoke all on function public.firebase_account_id(text,text) from public, anon, authenticated;
grant execute on function public.firebase_account_id(text,text) to service_role;

-- Kun en verifisert server kan etablere koblingen. Konflikt overskriver aldri en konto.
create function public.register_firebase_identity(p_user_id uuid, p_uid text, p_phone text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  insert into private.firebase_identities(user_id,uid,phone) values(p_user_id,p_uid,p_phone)
    on conflict do nothing;
  return exists(select 1 from private.firebase_identities
    where user_id=p_user_id and uid=p_uid and phone=p_phone and project='din-venn');
end;
$$;
revoke all on function public.register_firebase_identity(uuid,text,text) from public, anon, authenticated;
grant execute on function public.register_firebase_identity(uuid,text,text) to service_role;

-- Engangsbytte av Firebase-token: et stjålet/gjenbrukt token kan ikke brukes om igjen.
create table private.firebase_token_exchanges (
  token_hash text primary key,
  expires_at timestamptz not null
);
revoke all on private.firebase_token_exchanges from public, anon, authenticated;
create function public.consume_firebase_token(p_hash text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  delete from private.firebase_token_exchanges where expires_at < now();
  insert into private.firebase_token_exchanges values (p_hash, now() + interval '1 hour 5 minutes')
    on conflict do nothing;
  return found;
end;
$$;
revoke all on function public.consume_firebase_token(text) from public, anon, authenticated;
grant execute on function public.consume_firebase_token(text) to service_role;

create function public.has_verified_phone()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users u join private.firebase_identities f on f.user_id=u.id
    where u.id = auth.uid() and f.project='din-venn' and f.phone='+' || u.phone
    and u.phone_confirmed_at is not null
    and u.phone ~ '^47[0-9]{8}$'
    and u.raw_app_meta_data -> 'dinvenn_firebase' ->> 'project' = 'din-venn'
    and length(u.raw_app_meta_data -> 'dinvenn_firebase' ->> 'uid') > 0
    and u.raw_app_meta_data -> 'dinvenn_firebase' ->> 'phone' = '+' || u.phone);
$$;
revoke all on function public.has_verified_phone() from public, anon;
grant execute on function public.has_verified_phone() to authenticated;

create function public.require_verified_phone_for_claim()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from private.phone_auth_settings where required_for_claim)
     and (auth.uid() is distinct from new.user_id or not public.has_verified_phone()) then
    raise exception 'Bekreft telefonnummeret ditt på Min side før du henter en vennepris.' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.require_verified_phone_for_claim() from public, anon, authenticated;
create trigger require_verified_phone_for_claim before insert on public.deal_redemptions
  for each row execute function public.require_verified_phone_for_claim();

commit;
