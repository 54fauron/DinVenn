-- Kjør først etter at firebase-phone-auth er publisert og SMS/kontokobling er testet.
-- Nye QR-koder krever deretter et Firebase-bekreftet norsk telefonnummer.
-- Utstedte QR-koder beholdes. Vanlig e-postinnlogging beholdes for eksisterende kontoer.
begin;
update private.phone_auth_settings set required_for_claim = true where id = true;
commit;
-- Ved behov for å slå av kravet: update private.phone_auth_settings set required_for_claim = false where id = true;
