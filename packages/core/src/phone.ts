export function norwegianPhone(value: string) {
  let normalized = value.replace(/[\s()-]/g, "");
  if (/^\d{8}$/.test(normalized)) normalized = "+47" + normalized;
  if (normalized.startsWith("0047")) normalized = "+" + normalized.slice(2);
  if (!/^\+47\d{8}$/.test(normalized))
    throw new Error("Skriv et norsk telefonnummer med åtte sifre.");
  return normalized;
}
export function phoneError(error: unknown) {
  const code = (error as { code?: string })?.code;
  if (code === "auth/invalid-verification-code")
    return "Koden er feil. Prøv igjen.";
  if (code === "auth/code-expired" || code === "auth/session-expired")
    return "Koden er utløpt. Be om en ny SMS.";
  if (code === "auth/too-many-requests" || code === "auth/quota-exceeded")
    return "For mange forsøk. Vent litt før du prøver igjen.";
  if (code === "auth/network-request-failed")
    return "Sjekk internettforbindelsen og prøv igjen.";
  if (code === "auth/captcha-check-failed")
    return "Sikkerhetskontrollen må gjøres på nytt. Prøv igjen.";
  if (code === "auth/billing-not-enabled")
    return "Firebase krever aktiv fakturering (Blaze) for å sende ekte SMS. Kontakt DinVenn.";
  if (code === "auth/operation-not-allowed")
    return "Telefoninnlogging er deaktivert i Firebase, eller SMS til Norge er ikke tillatt. Kontakt DinVenn.";
  if (code === "auth/unauthorized-domain")
    return "Denne nettadressen er ikke godkjent for telefoninnlogging i Firebase. Kontakt DinVenn.";
  if (typeof code === "string" && code.startsWith("auth/"))
    return "Kunne ikke bekrefte nummeret. Prøv igjen.";
  return error instanceof Error
    ? error.message
    : "Kunne ikke bekrefte nummeret. Prøv igjen.";
}
