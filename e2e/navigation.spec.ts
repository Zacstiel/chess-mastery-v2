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
for (const [width, height] of [
  [360, 680],
  [390, 720],
])
  test(
    "short viewport " + width + " avoids Android controls",
    async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await page.addStyleTag({ content: ":root{--bottom-inset:24px}" });
      await page.getByRole("button", { name: "Start quick check" }).click();
      const last = page.locator(".answers button").last();
      await expect(last).toBeVisible();
      const fits = async (selector: string) => {
        const b = await page.locator(selector).boundingBox();
        expect(b!.y + b!.height).toBeLessThanOrEqual(height - 24);
      };
      await fits(".answers button:last-child");
      await page.goto("/#analysis");
      await expect(page.locator(".stats")).toContainText("Depth");
      await fits(".analysisPage .navigation");
      const title = await page.locator(".engine h1").boundingBox();
      const stats = await page.locator(".stats").boundingBox();
      expect(stats!.y).toBeGreaterThanOrEqual(title!.y + title!.height);
      const sq = page.locator("[data-square=e2]");
      await sq.dispatchEvent("pointerdown", {
        isPrimary: true,
        button: 0,
        pointerType: "touch",
      });
      await expect(page.locator(".board")).toHaveAttribute(
        "data-selected",
        "e2",
      );
      await sq.dispatchEvent("pointercancel");
      await expect(page.locator(".board")).not.toHaveAttribute(
        "data-selected",
        "e2",
      );
    },
  );
