import { test, expect } from "@playwright/test";
test("SMS-test viser telefon, samtykke, norsk validering og gammel e-postinnlogging", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("https://dinvenn-test.supabase.co/**", (r) =>
    r.fulfill({ json: [] }),
  );
  await page.goto("/?sms-test=1");
  await page.getByRole("tab", { name: "Meg", exact: true }).click();
  const form = page.getByRole("region", { name: "Logg inn med SMS" });
  await expect(form).toBeVisible();
  await expect(page.getByLabel("E-post", { exact: true })).toHaveCount(0);
  await form.getByLabel("Navnet ditt").fill("Testvenn");
  await form.getByLabel("Telefonnummer", { exact: true }).fill("123");
  await form.getByRole("checkbox").check();
  await form
    .getByRole("button", { name: "Send SMS-kode", exact: true })
    .click();
  await expect(form.getByRole("alert")).toHaveText(
    "Skriv et norsk telefonnummer med åtte sifre.",
  );
  await page
    .getByRole("button", { name: "Har allerede konto med e-post" })
    .click();
  await expect(page.getByLabel("E-post", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Opprett en konto", exact: true }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Bytt til engelsk" }).click();
  await expect(
    page.getByRole("heading", { name: "Sign in with SMS" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
