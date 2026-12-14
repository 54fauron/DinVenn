import { createClient } from "npm:@supabase/supabase-js@2.99.0";
import { createRemoteJWKSet, jwtVerify } from "npm:jose@6.1.3";
import { createHandler } from "./handler.ts";
const keys = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com",
  ),
);
const apiKey = Deno.env.get("FIREBASE_WEB_API_KEY");
const options = { auth: { persistSession: false, autoRefreshToken: false } };
Deno.serve(
  createHandler({
    admin: createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      options,
    ),
    apiKey,
    verifyToken: async (token) =>
      (
        await jwtVerify(token, keys, {
          issuer: "https://securetoken.google.com/din-venn",
          audience: "din-venn",
          algorithms: ["RS256"],
        })
      ).payload,
    lookupAccount: async (token) => {
      const response = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey!)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken: token }),
        },
      );
      if (!response.ok) return undefined;
      return (await response.json()).users?.[0];
    },
    createVerifier: () =>
      createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_ANON_KEY")!,
        options,
      ),
  }),
);
