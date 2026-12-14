import type { SupabaseClient } from "npm:@supabase/supabase-js@2.99.0";
import { phoneIdentity, allowedOrigin } from "./validation.ts";
type FirebaseAccount = {
  disabled?: boolean;
  localId: string;
  phoneNumber: string;
  validSince?: string;
};
export function createHandler({
  admin,
  verifyToken,
  lookupAccount,
  createVerifier,
  apiKey,
}: {
  admin: SupabaseClient;
  verifyToken: (token: string) => Promise<Record<string, unknown>>;
  lookupAccount: (token: string) => Promise<FirebaseAccount | undefined>;
  createVerifier: () => SupabaseClient;
  apiKey?: string;
}) {
  const project = "din-venn";
  const json = (body: unknown, status: number, origin: string) =>
    new Response(JSON.stringify(body), {
      status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": origin,
        Vary: "Origin",
        "Cache-Control": "no-store",
        "Access-Control-Allow-Headers":
          "content-type, authorization, apikey, x-client-info",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
      },
    });
  function fail(message: string): never {
    throw new Error(message);
  }

  return async (req: Request) => {
    const origin = req.headers.get("origin") || "";
    if (!allowedOrigin(origin))
      return new Response("Forbidden", { status: 403 });
    if (req.method === "OPTIONS") return json({}, 200, origin);
    if (req.method !== "POST")
      return json({ error: "Metoden er ikke tillatt." }, 405, origin);
    if (!apiKey)
      return json(
        { error: "SMS-innlogging er ikke aktivert på serveren ennå." },
        503,
        origin,
      );
    try {
      const raw = await req.text();
      if (raw.length > 16000)
        return json({ error: "Ugyldig forespørsel." }, 413, origin);
      const { firebaseToken, existingAccessToken, name } = JSON.parse(raw);
      if (typeof firebaseToken !== "string" || firebaseToken.length > 12000)
        fail("Bekreft nummeret på nytt.");
      const payload = await verifyToken(firebaseToken);
      const identity = phoneIdentity(payload);
      // Kontroller også deaktivering og tilbakekalling hos Firebase, ikke bare JWT-signaturen.
      const account = await lookupAccount(firebaseToken);
      if (
        !account ||
        account.disabled ||
        account.localId !== identity.uid ||
        account.phoneNumber !== identity.phone ||
        Number(account.validSince || 0) > Number(payload.auth_time)
      )
        fail("Bekreft nummeret på nytt.");

      let existing = null;
      if (existingAccessToken !== undefined) {
        if (typeof existingAccessToken !== "string")
          fail("Logg inn på den eksisterende kontoen på nytt.");
        const { data, error } = await admin.auth.getUser(existingAccessToken);
        if (error || !data.user)
          fail("Logg inn på den eksisterende kontoen på nytt.");
        existing = data.user;
      }
      const { data: mapped, error: mapError } = await admin.rpc(
        "firebase_account_id",
        { p_project: project, p_uid: identity.uid },
      );
      if (mapError)
        return json(
          {
            error: "SMS-innlogging er ikke ferdig satt opp. Prøv igjen senere.",
          },
          503,
          origin,
        );
      if (existing && mapped && mapped !== existing.id)
        fail("Nummeret er allerede koblet til en annen konto.");
      if (
        existing?.app_metadata?.dinvenn_firebase &&
        existing.app_metadata.dinvenn_firebase.uid !== identity.uid
      )
        fail(
          "Kontoen har allerede et annet telefonnummer. Kontakt DinVenn for å endre det.",
        );
      const tokenHash = Array.from(
        new Uint8Array(
          await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(firebaseToken),
          ),
        ),
        (b) => b.toString(16).padStart(2, "0"),
      ).join("");
      const { data: consumed, error: consumeError } = await admin.rpc(
        "consume_firebase_token",
        { p_hash: tokenHash },
      );
      if (consumeError || !consumed)
        fail("Denne bekreftelsen er brukt. Bekreft nummeret på nytt.");

      const metadata = { project, uid: identity.uid, phone: identity.phone };
      let user;
      if (existing) {
        const { data, error } = await admin.auth.admin.updateUserById(
          existing.id,
          {
            phone: identity.phone,
            phone_confirm: true,
            app_metadata: {
              ...existing.app_metadata,
              dinvenn_firebase: metadata,
            },
          },
        );
        if (error)
          fail(
            "Nummeret kan ikke kobles til denne kontoen. Det kan allerede være i bruk.",
          );
        user = data.user;
      } else if (mapped) {
        const { data, error } = await admin.auth.admin.getUserById(mapped);
        if (error) fail("Kunne ikke åpne kontoen. Prøv igjen.");
        user = data.user;
        if (user?.app_metadata?.dinvenn_firebase?.phone !== identity.phone)
          fail(
            "Telefonnummeret er endret. Kontakt DinVenn for å bekrefte kontoen.",
          );
      } else {
        if (
          typeof name !== "string" ||
          name.trim().length < 1 ||
          name.trim().length > 80
        )
          fail("Skriv navnet ditt (maks 80 tegn).");
        const digest = Array.from(
          new Uint8Array(
            await crypto.subtle.digest(
              "SHA-256",
              new TextEncoder().encode(`${project}:${identity.uid}`),
            ),
          ),
          (b) => b.toString(16).padStart(2, "0"),
        ).join("");
        // Intern adresse, ikke en postkasse. generateLink sender aldri e-post.
        const { data, error } = await admin.auth.admin.createUser({
          email: `${digest}@phone.dinvenn.invalid`,
          email_confirm: true,
          phone: identity.phone,
          phone_confirm: true,
          app_metadata: { dinvenn_firebase: metadata },
          user_metadata: { display_name: name.trim() },
        });
        if (error)
          fail(
            "Kunne ikke opprette kontoen. Hvis du har konto fra før, logg inn med e-post og koble nummeret på Min side.",
          );
        user = data.user;
      }
      if (
        !user?.email ||
        (user.banned_until && new Date(user.banned_until) > new Date())
      )
        fail("Kontoen er ikke tilgjengelig.");
      const { data: registered, error: registerError } = await admin.rpc(
        "register_firebase_identity",
        {
          p_user_id: user.id,
          p_uid: identity.uid,
          p_phone: identity.phone,
        },
      );
      if (registerError || !registered)
        fail("Nummeret er allerede koblet til en annen konto.");
      const factors = await admin.auth.admin.mfa.listFactors({
        userId: user.id,
      });
      if (
        factors.error ||
        factors.data?.factors.some((f) => f.status === "verified")
      )
        fail(
          "Denne kontoen krever ekstra sikkerhet. Bruk den eksisterende innloggingen.",
        );
      const { data: link, error: linkError } =
        await admin.auth.admin.generateLink({
          type: "magiclink",
          email: user.email,
        });
      if (linkError) fail("Kunne ikke logge inn. Prøv igjen.");
      // Bruk en egen klient: admin-klienten må aldri overta brukerens session.
      const verifier = createVerifier();
      const { data, error } = await verifier.auth.verifyOtp({
        token_hash: link.properties.hashed_token,
        type: "magiclink",
      });
      if (error || !data.session || data.user?.id !== user.id)
        fail("Kunne ikke logge inn. Prøv igjen.");
      return json(
        {
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        },
        200,
        origin,
      );
    } catch (error) {
      // Aldri logg token, telefonnummer, interne Supabase-feil eller nøkler.
      const known =
        error instanceof Error &&
        /^(Bekreft|Logg inn|Nummeret|Kontoen|Denne|Skriv|Kunne ikke)/.test(
          error.message,
        );
      return json(
        {
          error: known
            ? error.message
            : "Kunne ikke bekrefte nummeret. Prøv igjen.",
        },
        400,
        origin,
      );
    }
  };
}
