import { test, expect } from "@playwright/test";
test("bedriftsportalen har offentlig kontakt med fast mørkt ikon", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Kontakt", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Kontakt", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Ronny Faune", { exact: true })).toBeVisible();
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    "/dinvenn-logo-dark.png",
  );
  await page.getByRole("link", { name: "Switch to English" }).click();
  await expect(
    page.getByRole("heading", { name: "Contact", exact: true }),
  ).toBeVisible();
});
