# Firebase SMS-innlogging

Status 14. desember 2026: implementert for nettsidene/PWA-en. Firebase-prosjekt: `din-venn`. Ingen Analytics, Firestore eller Firebase Hosting brukes. Expo Go bruker fortsatt eksisterende innlogging; Firebase sin web-reCAPTCHA kjøres ikke i native-appen.

## Test før generell aktivering

- Åpne `https://dinvenn.app/?sms-test=1`, velg **Meg**.
- Har du en eksisterende konto: velg e-postinnlogging først. På **Min side** bekrefter du nummeret. Da beholdes samme konto, favoritter, anmeldelser og QR-koder. Nummeret kan ikke kobles til to kontoer.
- For en ny konto: oppgi navn og norsk nummer, les/godta informasjonen om Google, send SMS og skriv koden. Eksisterende SMS-brukere bruker samme skjema.
- Test også `https://bedrift.dinvenn.app/?sms-test=1`. En eksisterende bedriftskonto må kobles etter e-postinnlogging for å beholde medlemskapene.
- Test feil kode, ny kode, innlogging etter utlogging og at kontoens tidligere innhold beholdes. Testnumre fra Firebase er ikke ekte SMS og dokumenterer ikke levering til telefon.

Testlenken viser bare et annet skjema; alle serverkontroller er identiske med vanlig innlogging. Den gir ingen ekstra databasetilgang.

Ekte SMS krever Firebase **Blaze** med fakturering. Ikke aktiver betalt SMS uten avklart eierskap og betalingsansvar. Fiktive testnumre/koder konfigureres i Firebase Authentication → Phone → Phone numbers for testing. De er kun for testing og må ikke deles offentlig eller brukes som vanlige brukerkontoer.

## Firebase Console

1. Authentication → Sign-in method: Phone aktivert.
2. Settings → Authorized domains: `dinvenn.app` og `bedrift.dinvenn.app`.
3. Settings → SMS region policy: tillat Norge (+47). Serveren avviser andre land også.
4. Behold Firebase-prosjektet og API-nøkkelen fra `packages/core/src/firebase-config.ts`. Dette er offentlig klientkonfigurasjon. Hvis API-begrensninger endres, må Identity Toolkit API fortsatt være tilgjengelig for både web-SDK og serverens tokenoppslag.
5. SDK-et håndterer reCAPTCHA. Ingen egen reCAPTCHA-nøkkel skal legges inn i klienten.

## Serveroppsett

Dette krever en utvikler som er logget inn med Supabase CLI. Ikke del tilgangstoken eller service_role-nøkkel i chat/repo.

```sh
npx supabase login
npx supabase db query --remote=hojipheiqjfuyxiappsa --file supabase/upgrade-firebase-sms.sql --yes
npx supabase secrets set --remote=hojipheiqjfuyxiappsa --env-file /sti/til/lokal/firebase-server.env --yes
npx supabase functions deploy firebase-phone-auth --remote=hojipheiqjfuyxiappsa --use-api --no-verify-jwt --yes
```

Den lokale, ikke-versjonerte env-filen skal inneholde `FIREBASE_WEB_API_KEY=` etterfulgt av den **offentlige** API-nøkkelen fra Firebase-konfigurasjonen. Ikke legg inn en service account. Supabase leverer funksjonens egne servernøkler automatisk. Oppgraderingen kjøres bare én gang; den oppretter migrasjon 22. Ikke kjør `setup.sql` på eksisterende database.

`verify_jwt=false` er tilsiktet: nye brukere har ikke Supabase-økt ennå. Funksjonen verifiserer Firebase-tokenets RS256-signatur, issuer, audience, utløp, fersk telefoninnlogging og telefonnummer, og sjekker deaktivert/tilbakekalt konto hos Google. Kun de to eksakte DinVenn-originene tillates. Ingen telefonnummer eller token logges av funksjonen.

## Hvordan kontoene bevares

Firebase brukes kun til telefonbekreftelsen. Det opprettes ikke en Firebase-JWT-basert databasetilkobling, og `auth.uid()` fortsetter å være en Supabase UUID.

- En privat identitetstabell binder Firebase UID og telefon til én eksisterende/ny Supabase UUID. Klienter har ingen skrivetilgang.
- Kobling krever både gyldig eksisterende Supabase-økt og fersk Firebase-telefonbekreftelse. Ingen kontoer slås sammen basert på bare en e-postadresse eller et innsendt brukernummer.
- For nye telefonkontoer brukes en intern `.invalid`-adresse i Supabase, ikke en ekte postkasse. Den vises ikke på Min side. Telefonnummeret vises i stedet.
- Serveren bruker Supabase Admin `generateLink` og konsumerer engangstokenet selv med `verifyOtp` for å opprette en vanlig Supabase-økt. **Ingen e-post sendes**, og ingen servernøkkel/internlenke returneres til nettleseren. Supabase sine vanlige API-begrensninger gjelder fortsatt.
- Firebase-tokenet kan bare byttes én gang. Firebase-økten ligger i minnet under bekreftelsen og logges deretter ut; Supabase håndterer lagret økt og utlogging som før.
- Kontoer med verifisert MFA får ikke en SMS-basert snarvei rundt MFA. Bytte av telefonnummer/kontokonflikter håndteres med brukerstøtte i denne versjonen.

## Generell aktivering etter testen

1. Kontroller en reell SMS og kontokobling på begge nettsteder. Avklar Google/Firebase sin telefon-/reCAPTCHA-behandling og oppdater/gjennomgå personverninformasjonen før generell bruk. De eksisterende juridiske sidene er fortsatt utkast; den nye SMS-teksten gjør dem ikke ferdige.
2. Sett `VITE_FIREBASE_PHONE_ENABLED=true` i byggemiljøet til **begge** Cloudflare-byggene og bygg/publiser på nytt. Ved manuell bygging: `VITE_FIREBASE_PHONE_ENABLED=true npm run build:all` før deploy. Dette viser SMS som standard; eksisterende e-postinnlogging og passordgjenoppretting beholdes.
3. Kjør `supabase/activate-firebase-sms.sql` for å kreve verifisert telefon ved nye uthentinger. Dette er en separat aktivering, ikke del av første oppgradering. Utstedte QR-koder beholdes. En bruker kan ikke omgå kravet ved å kalle `claim_deal` direkte.

Flere e-postadresser gir da ikke flere kontoer med samme telefonnummer. Det hindrer ikke at én person eier flere numre. Telefonnummer kan også bli overført til en ny eier; manuell kontogjenoppretting må derfor ikke baseres på nummeret alene.

Ved tekniske problemer kan kravet slås av med `update private.phone_auth_settings set required_for_claim=false where id=true;`. Sett byggevariabelen til `false` og bygg/publiser igjen for å gå tilbake til forrige innlogging. Kontoene og nummerkoblingene beholdes.

## Kontroller

Automatiske tester dekker nummer-/tokenvalidering, kobling uten UUID-endring, replay, feil konto, MFA, private databasetilganger og serverkrav for QR, samt skjema og e-postfallback i mobil-/PC-nettleser. JWT-signaturen kontrolleres av `jose` i Edge Function; de lokale testene bruker en injisert tokenverifikator og beviser ikke Firebase/SMS-levering. Deno typekontrollerer produksjonsfunksjonen. En ekte SMS, produksjonskontokobling og Firebase-fakturering må prøves manuelt før endelig aktivering.

Kilder: [Firebase telefoninnlogging](https://firebase.google.com/docs/auth/web/phone-auth), [verifisering av ID-token](https://firebase.google.com/docs/auth/admin/verify-id-tokens), [Supabase Admin generateLink](https://supabase.com/docs/reference/javascript/auth-admin-generatelink).
