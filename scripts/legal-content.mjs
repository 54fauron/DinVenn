// Single content source for both sites; policies stay private previews until confirmed.
export const labels = {
  nb: {
    privacy: "Personvern",
    terms: "Vilkår",
    contact: "Kontakt",
    back: "Tilbake til DinVenn",
    updated: "Sist oppdatert",
    draft:
      "UTKAST – ikke publisert som gjeldende vilkår eller personvernerklæring",
    pending: "Vi klargjør informasjonen",
    pendingText:
      "Denne siden er under arbeid. Kontakt oss hvis du har spørsmål om personvern eller bruk av DinVenn.",
    toc: "På denne siden",
    email: "Send e-post",
    operator: "Om DinVenn",
    manager: "Daglig leder",
    technical: "Teknisk kontakt",
    org: "Organisasjonsnummer",
    address: "Post-/forretningsadresse",
    help: "Hjelp med nettsiden",
    rights: "Personvern og sletting",
    offers: "Spørsmål om et tilbud",
    emailNote:
      "Du åpner e-postappen din. Meldingen sendes først når du selv sender den.",
    avoid:
      "Ikke send passord, QR-koder, fødselsnummer eller andre sensitive opplysninger.",
    theme: "Bytt mellom lyst og mørkt tema",
  },
  en: {
    privacy: "Privacy",
    terms: "Terms",
    contact: "Contact",
    back: "Back to DinVenn",
    updated: "Last updated",
    draft: "DRAFT – not published as current terms or privacy notice",
    pending: "We are preparing this information",
    pendingText:
      "This page is being prepared. Contact us if you have questions about privacy or using DinVenn.",
    toc: "On this page",
    email: "Send email",
    operator: "About DinVenn",
    manager: "General manager",
    technical: "Technical contact",
    org: "Organisation number",
    address: "Postal/business address",
    help: "Website support",
    rights: "Privacy and deletion",
    offers: "Questions about an offer",
    emailNote:
      "This opens your email app. The message is sent only when you send it yourself.",
    avoid:
      "Do not send passwords, QR codes, national identity numbers or other sensitive information.",
    theme: "Switch between light and dark mode",
  },
};
export function sections(page, lang, c) {
  const en = lang === "en";
  if (page === "privacy")
    return en
      ? [
          [
            "Who is responsible?",
            `${c.legalName || c.operatorDescription} operates DinVenn. General manager: ${c.manager}. Contact: ${c.email}. This draft still requires confirmation of the legal entity, provider arrangements and retention rules.`,
          ],
          [
            "Your account",
            "Signing up provides your email address, password and display name. Supabase handles authentication. We store an account reference and profile; home city is optional. Account data lets you sign in, save favourites and use offers. Proposed basis: performance of the service agreement, GDPR Article 6(1)(b). You can browse without an account.",
          ],
          [
            "Offers and games",
            "Claiming an offer stores the offer reference, account reference, unique code, issue/expiry time and redemption status. Game rounds store game type, progress, attempts, outcome and expiry so a won round can unlock a code. The rhythm game sends tap times for scoring; its database stores the result rather than raw tap times. Free play in the game corner runs locally. Proposed basis: performance of the service agreement.",
          ],
          [
            "Reviews and public information",
            "Reviews contain your rating, text, date and choice of anonymous display. Your display name is shown if you choose to publish with a name. Anonymous display hides the name from other users and the business; DinVenn can still associate the review with your account. You can edit or delete your own review. Businesses can reply and delete their own replies; administrators can moderate content. Proposed bases: the requested publication service and legitimate interests in safe, relevant content, Article 6(1)(b)/(f), to be assessed before publication.",
          ],
          [
            "Business accounts",
            "Business profiles include contact information, addresses, branches, images, offers, events and news. Public profile information is visible to visitors. Organisation numbers are restricted to the business and administrators in the pilot. Business members can access codes, account references and redemptions for their own offers, plus statistics. We do not give businesses your password or a list of your favourites.",
          ],
          [
            "Providers and maps",
            `Supabase provides authentication, database and image storage. Cloudflare hosts and delivers the sites. Connection data such as IP address, browser and time may be processed in their operational/security logs. Opening the web map requests map tiles from OpenStreetMap; address lookup uses Kartverket/Geonorge. These services receive your IP address and the relevant map area/address query. Directions open an external map service when you choose that action. Native maps use the device platform's map provider. The pilot does not request your precise GPS position. Database region: ${c.databaseRegion || "not yet verified"}. Provider agreements, retention, subprocessors and any transfers outside the EEA must be confirmed before this draft is published.`,
          ],
          [
            "Storage on your device",
            "The sites use local storage to keep your sign-in session and chosen language/theme. In the native app, the sign-in session is stored with SecureStore. The installed web app registers a service worker for navigation; the current code does not cache account/API responses for offline use. No advertising pixels or third-party analytics scripts were found in the reviewed application code. Provider account settings must be checked separately.",
          ],
          [
            "Retention and deletion",
            "Proposed rules for review: profiles and favourites are kept while needed for your account; reviews remain until you or an administrator remove them; codes, game rounds and business change history are kept only while needed to deliver offers, apply usage limits and handle disputes. Concrete review/deletion periods, backup retention and any legal exceptions must be approved and implemented before publication. The current pilot does not automatically delete an account when you sign out. Account deletion is handled manually on request.",
          ],
          [
            "When you contact us",
            "We receive your email address and the content you send to our contact mailbox, including any attachments you choose to add. We use this to answer you and handle support or privacy requests. The school email account and its provider arrangements must be checked with the school before publication of the full privacy notice. Do not send passwords, codes or sensitive documents. Proposed basis: handling your service request or a legitimate interest in responding to enquiries.",
          ],
          [
            "Your rights",
            `Write to ${c.email} for access, correction or deletion, and to ask about restriction, portability or objection where applicable. Explain what you need; do not attach identity documents initially. We may need proportionate confirmation that the account is yours. Rights requests are normally answered within one month; if an exception or extension applies, we explain why. You can complain to the Norwegian Data Protection Authority, Datatilsynet.`,
          ],
          [
            "Young users and changes",
            "Use a display name you are comfortable sharing. Do not put private addresses or sensitive information in reviews. The pilot does not offer paid subscriptions, purchases or SMS login through the app. Age restrictions for a business or event still apply. We will explain material changes to how your information is used; this notice is information, not a blanket consent to optional tracking.",
          ],
        ]
      : [
          [
            "Hvem har ansvaret?",
            `${c.legalName || c.operatorDescription} driver DinVenn. Daglig leder: ${c.manager}. Kontakt: ${c.email}. Dette utkastet krever fortsatt bekreftelse av juridisk virksomhet, leverandørforhold og sletterutiner.`,
          ],
          [
            "Kontoen din",
            "Ved registrering oppgir du e-postadresse, passord og visningsnavn. Supabase håndterer innloggingen. Vi lagrer en kontoreferanse og profil; hjemby er valgfritt. Kontoopplysningene lar deg logge inn, lagre favoritter og bruke tilbud. Foreslått grunnlag: oppfyllelse av avtalen om tjenesten, personvernforordningen artikkel 6 nr. 1 bokstav b. Du kan utforske uten konto.",
          ],
          [
            "Tilbud og spill",
            "Når du henter et tilbud, lagres tilbudsreferanse, kontoreferanse, unik kode, utstedelses-/utløpstid og innløsningsstatus. Spillrunder lagrer spilltype, fremdrift, forsøk, resultat og utløp slik at en vunnet runde kan gi en kode. Rytmespillet sender trykktidspunkter til poengberegning; databasen lagrer resultatet fremfor de rå trykktidspunktene. Fritt spill i spillhjørnet kjører lokalt. Foreslått grunnlag: oppfyllelse av avtalen om tjenesten.",
          ],
          [
            "Anmeldelser og offentlig innhold",
            "Anmeldelser inneholder stjerner, tekst, dato og valget om anonym visning. Visningsnavnet vises hvis du velger å publisere med navn. Anonym visning skjuler navnet for andre brukere og bedriften; DinVenn kan fortsatt knytte anmeldelsen til kontoen din. Du kan endre eller slette egen anmeldelse. Bedrifter kan svare og slette egne svar; administrator kan moderere innhold. Foreslåtte grunnlag: tjenesten du ber om og berettiget interesse i trygt, relevant innhold, artikkel 6 nr. 1 bokstav b/f. Interesseavveiningen må vurderes før publisering.",
          ],
          [
            "Bedriftskontoer",
            "Bedriftsprofiler inneholder kontaktinformasjon, adresser, avdelinger, bilder, tilbud, arrangementer og nyheter. Offentlig profilinformasjon vises til besøkende. Organisasjonsnummer er begrenset til bedriften og administrator i piloten. Bedriftsmedlemmer kan se koder, kontoreferanser og innløsninger for egne tilbud, i tillegg til statistikk. Vi gir ikke bedriftene passordet ditt eller en liste over favorittene dine.",
          ],
          [
            "Leverandører og kart",
            `Supabase leverer innlogging, database og bildelagring. Cloudflare drifter og leverer nettsidene. Tilkoblingsdata som IP-adresse, nettleser og tidspunkt kan behandles i drifts- og sikkerhetslogger hos leverandørene. Når du åpner webkartet, hentes kartbilder fra OpenStreetMap; adresseoppslag bruker Kartverket/Geonorge. Disse får IP-adressen din og det aktuelle kartutsnittet/adressesøket. Veibeskrivelse åpner en ekstern karttjeneste når du velger dette. Native kart bruker plattformens kartleverandør. Piloten ber ikke om din nøyaktige GPS-posisjon. Databaseregion: ${c.databaseRegion || "ikke bekreftet ennå"}. Leverandøravtaler, lagringstider, underleverandører og eventuelle overføringer utenfor EØS må avklares før utkastet publiseres.`,
          ],
          [
            "Lagring på enheten",
            "Nettsidene bruker lokal lagring for innloggingsøkten og valgt språk/tema. I den native appen lagres innloggingsøkten med SecureStore. Webappen registrerer en service worker for navigasjon; dagens kode mellomlagrer ikke kontodata/API-svar for frakoblet bruk. Vi fant ingen reklamepiksler eller tredjeparts analyseskript i den gjennomgåtte appkoden. Leverandørinnstillinger må kontrolleres separat.",
          ],
          [
            "Lagringstid og sletting",
            "Foreslåtte regler til gjennomgang: Profil og favoritter lagres mens de trengs for kontoen; anmeldelser til du eller administrator fjerner dem; koder, spillrunder og bedriftenes endringshistorikk bare mens det er nødvendig for tilbud, bruksgrenser og tvister. Konkrete kontroll-/slettefrister, sikkerhetskopier og eventuelle lovpålagte unntak må vedtas og settes i drift før publisering. Dagens pilot sletter ikke kontoen automatisk når du logger ut. Kontosletting håndteres manuelt på forespørsel.",
          ],
          [
            "Når du kontakter oss",
            "Vi mottar e-postadressen din og innholdet du sender til kontaktpostkassen, inkludert vedlegg du selv velger å sende. Vi bruker dette til å svare og håndtere brukerstøtte eller personvernforespørsler. Bruk av skolekontoen og dens leverandørforhold må avklares med skolen før den fullstendige erklæringen publiseres. Ikke send passord, koder eller sensitive dokumenter. Foreslått grunnlag: å håndtere forespørselen om tjenesten eller en berettiget interesse i å svare på henvendelser.",
          ],
          [
            "Rettighetene dine",
            `Skriv til ${c.email} for innsyn, retting eller sletting, og spørsmål om begrensning, dataportabilitet eller protest der det gjelder. Forklar hva du trenger; ikke legg ved legitimasjon i første melding. Vi kan trenge en forholdsmessig bekreftelse på at kontoen er din. Rettighetsforespørsler besvares normalt innen én måned; ved unntak eller forlengelse forklarer vi hvorfor. Du kan klage til Datatilsynet.`,
          ],
          [
            "Unge brukere og endringer",
            "Velg et visningsnavn du er komfortabel med å dele. Ikke legg private adresser eller sensitive opplysninger i anmeldelser. Piloten tilbyr ikke betalte abonnementer, kjøp eller SMS-innlogging i appen. Aldersgrenser hos bedrifter og arrangementer gjelder fortsatt. Vesentlige endringer i bruken av opplysninger skal forklares. Denne erklæringen er informasjon, ikke et generelt samtykke til valgfri sporing.",
          ],
        ];
  if (page === "terms")
    return en
      ? [
          [
            "About the pilot",
            `DinVenn is a pilot for discovering local businesses and offers, operated by ${c.legalName || c.operatorDescription}. Browsing and using a consumer account are free. Suggested business subscription prices are not active purchase agreements; no payment is taken through the current portal.`,
          ],
          [
            "Accounts",
            "Keep your credentials private and use information you are entitled to provide. Do not create extra accounts to bypass offer limits, share personal codes, automate games to obtain offers or misuse the service. Contact us if access is lost. A minor may need a parent/guardian for agreements they cannot enter independently; business and event age restrictions still apply.",
          ],
          [
            "Offers, games and redemption",
            "The business publishes the offer and its terms, dates and limits. Read these before playing or claiming. A randomly selected game must be won to obtain a new code. Playing is free and does not change the advertised discount. Availability is limited; a game reservation lasts up to one hour and never beyond the offer expiry. A code has its own expiry and redemption status. A code does not override offer terms or statutory consumer rights. Contact the business first about goods, services or an offer that was not honoured; contact DinVenn about technical faults.",
          ],
          [
            "Reviews and fair use",
            "Publish your own experience. Do not post threats, discriminatory language, private details about others, advertising or content you have no right to use. You can delete your own review; the business can reply but cannot delete your review. Administrators can hide or remove content that breaches these rules. Contact us to question a moderation decision.",
          ],
          [
            "Business responsibilities",
            "You must be authorised to represent the business. Keep addresses, offers, conditions and images accurate, and obtain permission for material you upload. New businesses await approval. Use redemption data only to deliver and administer your offers; do not use account references or codes for unrelated marketing or publish them. DinVenn approval is not a guarantee of every product or service. Paid business terms must be agreed separately before billing is enabled.",
          ],
          [
            "Problems, access and changes",
            `We may correct faults and restrict accounts or content where necessary to prevent misuse, protect users or comply with law. Where appropriate, we explain the reason and how to contact us. The pilot may have interruptions; report problems to ${c.email}. Changes apply prospectively and material changes will be communicated. These terms do not remove rights under mandatory law or provide blanket exclusions of responsibility.`,
          ],
        ]
      : [
          [
            "Om piloten",
            `DinVenn er en pilot for å finne lokale bedrifter og tilbud, drevet av ${c.legalName || c.operatorDescription}. Utforsking og brukerkonto er gratis. Prisforslag på bedriftssiden er ikke aktive kjøpsavtaler; dagens portal tar ikke betaling.`,
          ],
          [
            "Konto og bruk",
            "Hold innloggingen din privat, og oppgi informasjon du har rett til å bruke. Ikke lag ekstra kontoer for å omgå tilbudsgrenser, del personlige koder, automatiser spill for å hente tilbud eller misbruk tjenesten. Kontakt oss hvis du mister tilgang. Mindreårige kan trenge foresattes medvirkning for avtaler de ikke selv kan inngå; aldersgrenser hos bedrifter og arrangementer gjelder fortsatt.",
          ],
          [
            "Tilbud, spill og innløsning",
            "Bedriften publiserer tilbudet med vilkår, datoer og grenser. Les disse før du spiller eller henter kode. Et tilfeldig valgt spill må vinnes for å hente en ny kode. Spill er gratis og endrer ikke den annonserte rabatten. Tilgjengeligheten er begrenset; en spillreservasjon varer opptil én time og aldri lenger enn tilbudet. Koden har egen utløpstid og innløsningsstatus. En kode overstyrer ikke tilbudsvilkår eller lovfestede forbrukerrettigheter. Kontakt bedriften først om varen, tjenesten eller et tilbud som ikke ble godtatt; kontakt DinVenn ved tekniske feil.",
          ],
          [
            "Anmeldelser og god oppførsel",
            "Del egne erfaringer. Ikke publiser trusler, diskriminerende språk, private opplysninger om andre, reklame eller innhold du ikke har rett til å bruke. Du kan slette egen anmeldelse; bedriften kan svare, men ikke slette anmeldelsen din. Administrator kan skjule eller fjerne innhold som bryter reglene. Kontakt oss hvis du vil få vurdert en modereringsavgjørelse.",
          ],
          [
            "Bedriftens ansvar",
            "Du må ha rett til å representere bedriften. Hold adresser, tilbud, vilkår og bilder riktige, og sørg for tillatelse til materiale du laster opp. Nye bedrifter venter på godkjenning. Bruk innløsningsdata bare til å levere og administrere egne tilbud; ikke bruk kontoreferanser eller koder til annen markedsføring eller offentliggjør dem. Godkjenning fra DinVenn er ingen garanti for alle varer og tjenester. Betalte bedriftsvilkår skal avtales særskilt før fakturering åpnes.",
          ],
          [
            "Feil, tilgang og endringer",
            `Vi kan rette feil og begrense kontoer eller innhold når det er nødvendig for å motvirke misbruk, beskytte brukere eller følge loven. Der det passer, forklarer vi grunnen og hvordan du kan kontakte oss. Piloten kan ha avbrudd; meld feil til ${c.email}. Endringer gjelder fremover, og vesentlige endringer skal kommuniseres. Vilkårene tar ikke bort rettigheter etter ufravikelig lov og gir ingen generell ansvarsfraskrivelse.`,
          ],
        ];
  return [];
}
