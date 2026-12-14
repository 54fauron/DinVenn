// Ren validering deles med automatiske tester; JWT-signaturen verifiseres i index.ts.
export function allowedOrigin(origin: string) {
  return (
    origin === "https://dinvenn.app" || origin === "https://bedrift.dinvenn.app"
  );
}
export function phoneIdentity(
  payload: Record<string, unknown>,
  now = Math.floor(Date.now() / 1000),
) {
  const provider = payload.firebase as
    { sign_in_provider?: string } | undefined;
  if (
    typeof payload.sub !== "string" ||
    !payload.sub ||
    payload.sub.length > 128 ||
    provider?.sign_in_provider !== "phone" ||
    typeof payload.phone_number !== "string" ||
    !/^\+47\d{8}$/.test(payload.phone_number) ||
    typeof payload.auth_time !== "number" ||
    payload.auth_time > now + 30 ||
    now - payload.auth_time > 300 ||
    typeof payload.iat !== "number" ||
    payload.iat > now + 30 ||
    typeof payload.exp !== "number" ||
    payload.exp <= now
  )
    throw new Error("Bekreft nummeret på nytt.");
  return { uid: payload.sub, phone: payload.phone_number };
}
