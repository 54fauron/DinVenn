import { test, expect } from "@playwright/test";
test("tilbud hentes direkte til QR uten spill", async ({ page }) => {
  const gameRequests: string[] = [];
  page.on("request", (request) => {
    if (
      /\/(start_deal_game|play_deal_game|finish_rhythm_game)$/.test(
        new URL(request.url()).pathname,
      )
    )
      gameRequests.push(request.url());
  });
  const user = {
    id: "u1",
    email: "game@example.com",
    aud: "authenticated",
    role: "authenticated",
    user_metadata: { display_name: "Spiller" },
    app_metadata: {},
    created_at: new Date().toISOString(),
  };
  const jwt = `${Buffer.from('{"alg":"HS256"}').toString("base64url")}.${Buffer.from(JSON.stringify({ sub: user.id, exp: Math.floor(Date.now() / 1000) + 3600 })).toString("base64url")}.test`;
  let claimed = false,
    claimCalls = 0;
  const redemption = {
    id: "r1",
    deal_id: "d1",
    user_id: user.id,
    status: "issued",
    token: "unique-qr-token",
    issued_at: new Date().toISOString(),
    expires_at: "2099-01-01T00:00:00Z",
  };
  await page.route("https://dinvenn-test.supabase.co/**", (route) => {
    const request = route.request(),
      path = new URL(request.url()).pathname,
      data = request.postDataJSON();
    const send = (json: unknown, status = 200) =>
      route.fulfill({ status, json });
    if (request.method() === "OPTIONS") return send({});
    if (path.endsWith("/token"))
      return send({
        access_token: jwt,
        refresh_token: "refresh",
        expires_in: 3600,
        token_type: "bearer",
        user,
      });
    if (path.endsWith("/user")) return send(user);
    if (path.endsWith("/profiles"))
      return send({
        id: user.id,
        role: "user",
        display_name: "Spiller",
        home_city: "Drammen",
      });
    if (path.endsWith("/businesses"))
      return send([
        { id: "b1", name: "Testkafeen", status: "approved", city: "Drammen" },
      ]);
    if (path.endsWith("/deals"))
      return send([
        {
          id: "d1",
          business_id: "b1",
          title: "Vennepris",
          discount_type: "percent",
          discount_value: 10,
          status: "active",
          starts_at: "2026-01-01T00:00:00Z",
          max_per_user: 1,
          terms: "10 % på lunsj.",
        },
      ]);
    if (path.endsWith("/claim_deal")) {
      claimCalls++;
      claimed = true;
      return send(redemption);
    }
    if (path.endsWith("/deal_redemptions"))
      return send(claimed ? [redemption] : []);
    return send([]);
  });

  await page.goto("/");
  await page.getByRole("tab", { name: "Meg", exact: true }).click();
  await page.getByLabel("E-post", { exact: true }).fill(user.email);
  await page.getByLabel("Passord (minst 8 tegn)").fill("testpassword");
  await page.getByRole("button", { name: "Logg inn", exact: true }).click();
  await page.getByText("Vennepris", { exact: true }).first().click();
  await page
    .getByRole("button", { name: "Hent vennepris", exact: true })
    .click();
  await expect(
    page.getByRole("img", { name: "QR", exact: true }),
  ).toBeVisible();
  expect(claimCalls).toBe(1);
  expect(gameRequests).toEqual([]);
});
