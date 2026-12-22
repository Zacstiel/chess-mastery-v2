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
