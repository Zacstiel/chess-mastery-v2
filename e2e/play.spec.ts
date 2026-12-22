import { test, expect, type Page } from "@playwright/test";
async function shot(page: Page, name: string) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  const width = page.viewportSize()!.width;
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(width);
  if (process.env.PLAY_QA)
    await page.screenshot({
      path: process.env.PLAY_QA + "/p9-" + name + width + ".png",
      animations: "disabled",
    });
}
for (const width of [390, 1366])
  test.describe("Play " + width, () => {
    test.use({
      viewport: { width, height: width === 390 ? 844 : 768 },
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    test("spar, interrupt, resume and review a game", async ({ page }) => {
      const click = (name: string) =>
        page.getByRole("button", { name, exact: true }).click();
      const move = async () => {
        for (const s of ["e2", "e4"])
          await page.locator('[data-square="' + s + '"]').click();
      };
      await page.goto("/#play");
      await click("White");
      await click("5 + 3");
      await shot(page, "setup");
      await click("Start game");
      await page.getByText("Your move", { exact: true }).waitFor();
      await shot(page, "sparring");
      await move();
      await click("Takeback");
      await expect(page.getByText("Your move", { exact: true })).toBeVisible();
      await click("Hint");
      await move();
      await expect(page.locator(".play-panel__moves li")).toHaveCount(2, {
        timeout: 15000,
      });
      await click("Pause");
      await page.reload();
      await click("Resume your game");
      await expect(page.locator(".play-panel__moves li")).toHaveCount(2);
      page.once("dialog", (d) => d.accept());
      await click("Resign");
      await click("Review this game");
      await click("Skip to analysis");
      await expect(page.getByRole("button", { name: "Graph" })).toBeVisible({
        timeout: 15000,
      });
    });
  });
