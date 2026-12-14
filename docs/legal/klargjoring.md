Oppdatert 14. desember 2026: Supabase-regionen er bekreftet med prosjekt-API-et: `eu-central-1` (Frankfurt). Firebase SMS klargjøres; Google/Firebase, reCAPTCHA og telefonbehandling må tas med i gjennomgangen før generell aktivering. Se `docs/firebase-sms.md`.

Oppdatert 14. desember 2026: Spillene og lagrede spillrunder er fjernet med `upgrade-remove-games.sql`. Utkastene beskriver nå direkte uthenting.

# Klargjøring av personvern, vilkår og kontakt

Status 4. desember 2026: Kontaktsiden er klar til publisering. Personvernerklæring og vilkår er utkast. Dette er ikke en bekreftelse på at alle organisatoriske og juridiske krav er oppfylt.

Bekreftet av brukeren:

- DinVenn drives som ungdomsbedrift.
- Daglig leder: Josefine Meløy.
- Teknisk kontakt: Ronny Faune.
- Offentlig kontaktadresse: 54fauron@stud.akademiet.no.

Det er ikke bekreftet hva det registrerte virksomhetsnavnet/organisasjonsnummeret er, hvilken offentlig postadresse som eventuelt skal brukes, leverandør-/e-postavtalene eller konkrete slettefrister. Daglig leder er en rolle; hun er ikke automatisk personlig behandlingsansvarlig i stedet for virksomheten.

## Se gjennom utkastene

Kjør `npm run legal:preview`. Dette lager lesbare, tydelig merkede HTML-utkast på norsk og engelsk i `/private/tmp/dinvenn-legal-preview`:

- `personvern/index.html`
- `vilkar/index.html`
- `kontakt/index.html`
- `en/privacy/index.html`, `en/terms/index.html`, `en/contact/index.html`

Innholdet kommer fra `scripts/legal-content.mjs`; offentlige fakta står i `packages/core/src/legal-config.ts`. Begge nettsidene bygges fra samme kilde. Kontakt er tilgjengelig uten innlogging. E-postknappene åpner brukerens e-postprogram; ingenting sendes automatisk.

Mens status er `draft`, publiseres ikke utkasttekstene på nettsidene, og registreringen viser ikke aksept av upubliserte vilkår. Direkte besøk på `/personvern/` og `/vilkar/` viser bare en melding om at informasjonen klargjøres og en kontaktlenke. De er merket `noindex`. Ved fremtidig godkjent publisering får begge nettsidene lenker til dokumentene og informasjon ved registrering. Denne løsningen er ikke en uforanderlig logg over avtaleaksept.

## Finn Supabase-regionen

1. Åpne Supabase Dashboard og velg prosjekt `hojipheiqjfuyxiappsa`.
2. Finn prosjektets **Region** i prosjektoversikten eller prosjekt-/infrastrukturinnstillingene. Send bare regionnavnet eller regionkoden videre, ikke nøkler, databasepassord eller skjermbilder med hemmeligheter.
3. Skriv den faktisk valgte regionen i `databaseRegion`. Frankfurt er `eu-central-1` og Stockholm `eu-north-1`, men disse er eksempler, ikke bekreftede verdier for DinVenn.
4. Ikke opprett, flytt eller slett et prosjekt bare for å finne regionen. Supabase opplyser at bytte av region krever migrering til et nytt prosjekt. Det inngår ikke i dette arbeidet.

Regionvalg er ikke i seg selv en garanti for at alle leverandørdata holdes i EØS. Kart, global levering av bilder, støttefunksjoner, underleverandører og driftslogger må også vurderes. Kilder: [Supabase-regioner](https://supabase.com/docs/guides/platform/regions), [data residency og overføringer](https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq).

## Leverandøravtaler: gjennomgå med daglig leder/veileder

Supabase og Cloudflare publiserer databehandleravtaler som knyttes til deres tjenesteavtaler. Det er ikke nødvendigvis en egen knapp som skal klikkes. Bekreft hvem som er kunde/kontoeier, hvilke avtaler som gjelder, og lagre dato og kopi/versjon. Ikke marker avtalene som kontrollert bare fordi dokumentene finnes på nettet.

- [Supabase DPA](https://supabase.com/legal/customer-resources/data-processing-addendum).
- [Cloudflare DPA](https://www.cloudflare.com/cloudflare-customer-dpa/) og [GDPR-spørsmål for selvbetjente kunder](https://www.cloudflare.com/trust-hub/gdpr/).
- Avklar med skolen om studentkontoen kan brukes til brukerstøtte/personvernforespørsler for ungdomsbedriften, hvem som får tilgang, e-postleverandør og oppbevaring. Ikke be brukere sende legitimasjon eller sensitive vedlegg til en vanlig e-postadresse.
- Supabase Auth sender konto-e-post. Kontroller den faktiske e-postleverandøren/SMTP-konfigurasjonen, ikke gjett fra appkoden.
- Kartverket/Geonorge og OpenStreetMap mottar kart-/adresseforespørsler direkte. Kartlenker kan åpne andre leverandører. Avklar rollene deres; alle eksterne tjenester er ikke automatisk DinVenns databehandlere.

## Lagringstider og praktiske rettighetsrutiner

Utkastet beskriver formål og foreslåtte grunnlag. Daglig leder må fastsette frister og sørge for at de faktisk følges før teksten blir en endelig erklæring. En SQL-funksjon som kan rydde data, beviser ikke at en jobb er planlagt i produksjon.

- Konto/favoritter: bestem når inaktive kontoer skal vurderes og hvordan brukeren varsles.
- Innløsningshistorikk: behold det som er nødvendig for tilbudsgrenser og dokumenterte tvister. Sletting mens et tilbud fortsatt gjelder kan bryte `max_per_user`/`max_redemptions`; løs dette før en generell ryddejobb lages.
- Anmeldelser: brukeren kan slette egne. Avklar klager/moderering og eventuelle begrunnede unntak.
- Bedriftenes endringslogg, bilder og offentlige kontaktopplysninger: velg nødvendige frister. Loggen kan inneholde eldre verdier og overleve sletting av en bedrift.
- Driftslogger, sikkerhetskopier og e-post: dokumenter leverandørens faktiske frister og hva som skjer etter en sletteforespørsel.

Når noen ber om innsyn/sletting: registrer mottaksdato og ansvarlig person, bekreft kontoeierskap forholdsmessig, avgrens data til vedkommende, og svar normalt innen én måned. Forklar eventuelle lovlige unntak/forlengelser. Ikke send andre brukeres data eller servernøkler. En bedriftskonto kan kreve avklaring av eierskap/medlemmer før sletting; ikke lov at et enkelt klikk sletter alt. Inkluder eventuelle eldre loggdata og publiserte bilder i vurderingen. Denne oppgaven har ikke slettet eller eksportert noen konto.

## Før dokumentene publiseres som gjeldende

1. Bekreft registrert navn, eventuell organisasjonsnummer og offentlig post-/forretningsadresse; ikke bruk en privat hjemmeadresse ukritisk.
2. Bekreft region, leverandørforhold, skolepostkasse og eventuelle overføringer.
3. Vedta og iverksett nødvendige sletterutiner og dokumenter interesseavveining der berettiget interesse foreslås. Kontroller også regler og språk for unge brukere med veileder.
4. Gå gjennom norsk og engelsk tekst med Josefine/veileder. Fjern formuleringer om foreslått grunnlag og ubekreftede forhold først når fakta og rutinene er avklart.
5. Oppdater konfigurasjon og dokumentversjon. `status: published` krever bekreftet identitet, region og leverandør-/lagringsgjennomgang. Bygget avviser fortsatt provisoriske formuleringer. Kjør tester og bygg før publisering.

Personvernerklæringen er informasjon, ikke et generelt samtykke. Ikke krev samtykke til valgfri sporing for å få konto. Ingen ny sporing eller samtykkebanner er lagt til her. Koden bruker lokal lagring for innlogging og valgte innstillinger; sjekk også Cloudflare/Supabase-innstillinger utenfor repoet før dere konkluderer om hele produksjonstjenesten.

Kilder kontrollert 4. desember 2026: [Datatilsynet – opplysningskrav](https://www.datatilsynet.no/rettigheter-og-plikter/virksomhetenes-plikter/informasjon-og-apenhet/hva-skal-virksomheten-gi-informasjon-om/), [rett til informasjon](https://www.datatilsynet.no/rettigheter-og-plikter/den-registrertes-rettigheter/rett-til-informasjon/), [sporing og samtykke](https://www.datatilsynet.no/personvern-pa-ulike-omrader/internett-og-apper/bruk-av-informasjonskapsler-og-andre-sporingsteknologier/innledning/), [klage](https://www.datatilsynet.no/om-datatilsynet/kontakt-oss/klage-til-datatilsynet/).
