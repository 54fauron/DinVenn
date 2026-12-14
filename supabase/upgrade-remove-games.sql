-- Kjør én gang for å fjerne spillene. Ikke kjør setup.sql på eksisterende database.
begin;
-- Fjern spill og spillkrav. Tilbud, kontoer og utstedte QR-koder beholdes.
-- Bare tidligere spillrunder og spillfunksjoner slettes.
set search_path = public, extensions;
drop trigger if exists require_completed_deal_game on deal_redemptions;
drop function if exists require_completed_deal_game();
drop function if exists finish_rhythm_game(uuid,int,int[]);
drop function if exists play_deal_game(uuid,int,int);
drop function if exists start_deal_game(uuid);
drop function if exists game_public(deal_game_sessions);
drop function if exists game_ttt_result(jsonb);
drop function if exists new_memory_state();
drop function if exists new_side_game_state(text);
drop table if exists deal_game_sessions;
alter table deals drop constraint if exists deals_game_required;
alter table deals drop column if exists requires_game;

commit;
