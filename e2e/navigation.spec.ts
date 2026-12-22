import { test, expect } from "@playwright/test";
test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
});
test("primary routes and browser back", async ({ page }) => {
  await page.goto("/#analysis");
  const nav = page.getByRole("navigation", { name: "Primary navigation" });
  await expect(nav.getByRole("link")).toHaveCount(4);
  await nav.getByText("Play").click();
  await expect(page.getByText("Set up a game")).toBeVisible();
  await page.goBack();
  await expect(page.getByText(/Free analysis/)).toBeVisible();
});
test("skip, choose freely, resume a partial assessment", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Skip to Home").click();
  await expect(page.getByText("London System")).toHaveCount(0);
  await page.reload();
  await page.getByText(/Not assessed/).click();
  await page.locator(".answers button").first().click();
  await page.locator(".bottom button").click();
  await page.getByText("Skip to Home").click();
  await page.getByText("Resume check").click();
  await expect(page.getByText("2 of 5")).toBeVisible();
  await page.getByText("Skip to Home").click();
  await page.getByRole("link", { name: "Choose an opening" }).click();
  await page
    .locator(".opening-course")
    .filter({ hasText: "Italian Game" })
    .locator("button")
    .first()
    .click();
  await expect(
    page.getByRole("heading", { name: "Italian Game" }),
  ).toBeVisible();
});
test("welcome to bot and back to Home", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Play vs Bot" }).click();
  await page.locator(".primaryNav").getByText("Home").click();
  await expect(page.getByText("Start Today's Training")).toBeVisible();
});
