import { test } from "node:test";
import assert from "node:assert/strict";
import { createHandler } from "../supabase/functions/firebase-phone-auth/handler.ts";
import {
  phoneIdentity,
  allowedOrigin,
} from "../supabase/functions/firebase-phone-auth/validation.ts";
import { norwegianPhone, phoneError } from "../packages/core/src/phone.ts";
const claims = () => ({
  sub: "firebase-uid",
  phone_number: "+4791234567",
  firebase: { sign_in_provider: "phone" },
  auth_time: Math.floor(Date.now() / 1000),
  iat: Math.floor(Date.now() / 1000),
  exp: Math.floor(Date.now() / 1000) + 3600,
});
const user = {
  id: "uuid-existing",
  email: "existing@example.com",
  app_metadata: {},
};
function harness(overrides = {}) {
  const calls = [];
  const result = (data) => ({ data, error: null });
  const admin = {
    rpc: async (fn, args) => {
      calls.push([fn, args]);
      return result(fn === "firebase_account_id" ? null : true);
    },
    auth: {
      getUser: async () => result({ user }),
      admin: {
        updateUserById: async (id, input) => {
          calls.push(["link", id, input]);
          return result({
            user: { ...user, app_metadata: input.app_metadata },
          });
        },
        getUserById: async () => result({ user }),
        createUser: async (input) => {
          calls.push(["create", input]);
          return result({
            user: { ...user, id: "new-uuid", email: input.email },
          });
        },
        mfa: { listFactors: async () => result({ factors: [] }) },
        generateLink: async (input) => {
          calls.push(["generateLink", input]);
          return result({ properties: { hashed_token: "internal-hash" } });
        },
      },
    },
  };
  const verifier = {
    auth: {
      verifyOtp: async (input) => {
        calls.push(["verifyOtp", input]);
        return result({
          user: { id: "new-uuid" },
          session: { access_token: "access", refresh_token: "refresh" },
        });
      },
    },
  };
  const deps = {
    admin,
    apiKey: "public-key",
    verifyToken: async () => claims(),
    lookupAccount: async () => ({
      localId: "firebase-uid",
      phoneNumber: "+4791234567",
    }),
    createVerifier: () => verifier,
    ...overrides,
  };
  return { deps, calls, handler: createHandler(deps), admin, verifier };
}
function request(
  body = { firebaseToken: "signed-token", name: "Lokal venn" },
  origin = "https://dinvenn.app",
) {
  return new Request("https://example.com/functions/v1/firebase-phone-auth", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
test("norske nummer normaliseres og andre land / ugyldig lengde avvises", () => {
  for (const number of ["91234567", "+47 912 34 567", "004791234567"])
    assert.equal(norwegianPhone(number), "+4791234567");
  for (const number of ["+4691234567", "91234", "912345678", "abc"])
    assert.throws(() => norwegianPhone(number));
  assert.match(phoneError({ code: "auth/invalid-verification-code" }), /feil/);
});
test("bare nye telefonbekreftelser, norsk nummer og forventede domener godtas", () => {
  assert.equal(phoneIdentity(claims()).uid, "firebase-uid");
  for (const changes of [
    { auth_time: 1 },
    { auth_time: Date.now() },
    { exp: 1 },
    { sub: "" },
    { phone_number: "+4691234567" },
    { firebase: { sign_in_provider: "password" } },
  ])
    assert.throws(() => phoneIdentity({ ...claims(), ...changes }));
  assert.equal(allowedOrigin("https://dinvenn.app"), true);
  assert.equal(allowedOrigin("https://bedrift.dinvenn.app"), true);
  assert.equal(allowedOrigin("https://dinvenn.app.attacker.example"), false);
});
test("ny telefonkonto får Supabase-økt uten at servernøkler eller internlenke returneres", async () => {
  const { handler, calls } = harness();
  const response = await handler(request());
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    access_token: "access",
    refresh_token: "refresh",
  });
  const created = calls.find((c) => c[0] === "create")[1];
  assert.equal(created.phone_confirm, true);
  assert.equal(created.app_metadata.dinvenn_firebase.uid, "firebase-uid");
  assert.match(created.email, /^[a-f0-9]{64}@phone\.dinvenn\.invalid$/);
  assert.equal(
    calls.find((c) => c[0] === "verifyOtp")[1].token_hash,
    "internal-hash",
  );
});
test("eksisterende konto beholder UUID og metadata ved eksplisitt kobling", async () => {
  const h = harness();
  h.verifier.auth.verifyOtp = async () => ({
    data: { user, session: { access_token: "a", refresh_token: "r" } },
    error: null,
  });
  const response = await h.handler(
    request({
      firebaseToken: "signed-token",
      existingAccessToken: "existing-session",
    }),
  );
  assert.equal(response.status, 200);
  assert.equal(h.calls.find((c) => c[0] === "link")[1], user.id);
  assert.equal(
    h.calls.some((c) => c[0] === "create"),
    false,
  );
});
test("feil signatur, sperret eller tilbakekalt Firebase-konto avvises før skriving", async () => {
  for (const override of [
    {
      verifyToken: async () => {
        throw new Error("bad signature");
      },
    },
    {
      lookupAccount: async () => ({
        localId: "firebase-uid",
        phoneNumber: "+4791234567",
        disabled: true,
      }),
    },
    {
      lookupAccount: async () => ({
        localId: "firebase-uid",
        phoneNumber: "+4791234567",
        validSince: String(Math.floor(Date.now() / 1000) + 1),
      }),
    },
    {
      lookupAccount: async () => ({
        localId: "other",
        phoneNumber: "+4791234567",
      }),
    },
  ]) {
    const h = harness(override);
    assert.equal((await h.handler(request())).status, 400);
    assert.equal(h.calls.length, 0);
  }
});
test("token gjenbruk, ugyldig gammel økt og krysskobling avvises", async () => {
  for (const kind of ["replay", "bad-session", "other-account"]) {
    const h = harness();
    if (kind === "replay")
      h.admin.rpc = async () => ({ data: false, error: null });
    if (kind === "bad-session")
      h.admin.auth.getUser = async () => ({
        data: { user: null },
        error: { message: "bad" },
      });
    if (kind === "other-account")
      h.admin.rpc = async () => ({ data: "other-uuid", error: null });
    assert.equal(
      (
        await h.handler(
          request({ firebaseToken: "token", existingAccessToken: "old" }),
        )
      ).status,
      400,
    );
    assert.equal(
      h.calls.some((c) => ["create", "link", "generateLink"].includes(c[0])),
      false,
    );
  }
});
test("MFA kan ikke omgås med SMS og feil Supabase-bruker returnerer aldri økt", async () => {
  const h = harness();
  h.admin.auth.admin.mfa.listFactors = async () => ({
    data: { factors: [{ status: "verified" }] },
    error: null,
  });
  assert.equal((await h.handler(request())).status, 400);
  assert.equal(
    h.calls.some((c) => c[0] === "generateLink"),
    false,
  );
  const mismatch = harness();
  mismatch.verifier.auth.verifyOtp = async () => ({
    data: { user: { id: "attacker" }, session: { access_token: "secret" } },
    error: null,
  });
  const response = await mismatch.handler(request());
  assert.equal(response.status, 400);
  assert.doesNotMatch(await response.text(), /secret/);
});
test("feil origin, manglende konfigurasjon og metode stenges uten kontooperasjoner", async () => {
  const h = harness();
  assert.equal(
    (await h.handler(request({}, "https://evil.example"))).status,
    403,
  );
  assert.equal(h.calls.length, 0);
  assert.equal(
    (await harness({ apiKey: undefined }).handler(request())).status,
    503,
  );
  assert.equal(
    (
      await h.handler(
        new Request("https://example.com", {
          headers: { Origin: "https://dinvenn.app" },
        }),
      )
    ).status,
    405,
  );
});

test("oppsettsfeil skiller mellom fakturering, telefonleverandør og domene", () => {
  assert.match(phoneError({ code: "auth/billing-not-enabled" }), /Blaze/);
  assert.match(
    phoneError({ code: "auth/operation-not-allowed" }),
    /deaktivert/,
  );
  assert.match(
    phoneError({ code: "auth/unauthorized-domain" }),
    /nettadressen/,
  );
});
