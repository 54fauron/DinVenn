import { test, expect } from "@playwright/test";
test("portalens SMS-test beholder eksisterende innlogging og passordgjenoppretting", async ({
  page,
}) => {
  await page.route("https://dinvenn-test.supabase.co/**", (r) =>
    r.fulfill({ json: [] }),
  );
  await page.goto("/?sms-test=1");
  await expect(
    page.getByRole("heading", { name: "Logg inn med SMS" }),
  ).toBeVisible();
  await expect(page.getByLabel("E-post", { exact: true })).toHaveCount(0);
  await page
    .getByRole("button", { name: "Har allerede konto med e-post" })
    .click();
  await expect(page.getByLabel("E-post", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Ny her? Opprett konto" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Glemt passord?" }).click();
  await expect(
    page.getByRole("button", { name: "Send tilbakestillingslenke" }),
  ).toBeVisible();
});
