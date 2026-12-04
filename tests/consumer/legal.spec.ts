import { test, expect } from "@playwright/test";
test("kontakt er tilgjengelig uten konto på mobil og PC", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/kontakt/");
  await expect(
    page.getByRole("heading", { name: "Kontakt", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Josefine Meløy", { exact: true })).toBeVisible();
  await expect(page.getByText("Ronny Faune", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "54fauron@stud.akademiet.no", exact: true }),
  ).toHaveAttribute("href", /^mailto:/);
  await expect(
    page.getByRole("link", { name: "Send e-post", exact: true }),
  ).toHaveCount(2);
  await page
    .getByRole("button", { name: "Bytt mellom lyst og mørkt tema" })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect
    .poll(() =>
      page
        .locator(".brand img")
        .evaluate((img: HTMLImageElement) => img.naturalWidth),
    )
    .toBeGreaterThan(0);
  await page.screenshot({
    path: info.outputPath("contact-dark.png"),
    fullPage: true,
  });
  await page.getByRole("link", { name: "Switch to English" }).click();
  await expect(
    page.getByRole("heading", { name: "Contact", exact: true }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
  expect(errors).toEqual([]);
});
test("juridiske utkast blir ikke vist som ferdige offentlige avtaler", async ({
  page,
}) => {
  await page.goto("/personvern/");
  await expect(
    page.getByRole("heading", { name: "Vi klargjør informasjonen" }),
  ).toBeVisible();
  await expect(
    page.getByText("Foreslått grunnlag", { exact: false }),
  ).toHaveCount(0);
  await page.goto("/en/terms/");
  await expect(
    page.getByRole("heading", { name: "We are preparing this information" }),
  ).toBeVisible();
});

test("Kontakt-lenken fra Min side åpner kontaktsiden", async ({
  page,
  context,
}) => {
  await context.route("https://dinvenn.app/kontakt/", (r) =>
    r.fulfill({
      body: "<!doctype html><title>Kontakt | DinVenn</title><h1>Kontakt</h1>",
      contentType: "text/html",
    }),
  );
  await page.route("https://dinvenn-test.supabase.co/**", (r) =>
    r.fulfill({ json: [] }),
  );
  await page.goto("/");
  await page.getByRole("tab", { name: "Meg", exact: true }).click();
  const popup = page.waitForEvent("popup");
  await page.getByRole("link", { name: "Kontakt", exact: true }).click();
  const contact = await popup;
  await expect(contact).toHaveURL("https://dinvenn.app/kontakt/");
});
