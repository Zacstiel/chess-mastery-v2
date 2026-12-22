import { test, expect } from "@playwright/test";
for (const [width, height] of [
  [360, 800],
  [390, 844],
  [412, 915],
  [768, 1024],
  [1366, 768],
  [1920, 1080],
]) {
  test.describe("Visual " + width, () => {
    test.use({
      viewport: { width, height },
      isMobile: width <= 768,
      hasTouch: width <= 768,
    });
    test("core screens, navigation and reachable board", async ({ page }) => {
      test.setTimeout(90000);
      const failures: string[] = [];
      page.on("pageerror", (e) => failures.push(e.message));
      async function check(name: string, selector: string, fit = false) {
        const target = page.locator(selector).first();
        await expect(target).toBeVisible();
        await page.evaluate(async () => {
          window.scrollTo(0, 0);
          await document.fonts.ready;
          await new Promise((r) => requestAnimationFrame(r));
        });
        const metrics = await target.evaluate((el) => {
          const nav = document.querySelector(".primaryNav") as HTMLElement;
          const { top, bottom } = el.getBoundingClientRect();
          return {
            top,
            bottom,
            width: document.documentElement.scrollWidth,
            limit:
              nav.offsetHeight && getComputedStyle(nav).position === "fixed"
                ? nav.getBoundingClientRect().top
                : innerHeight,
          };
        });
        expect.soft(metrics.width, name).toBeLessThanOrEqual(width);
        if (fit) {
          expect.soft(metrics.top, name).toBeGreaterThanOrEqual(-1);
          expect
            .soft(metrics.bottom, name)
            .toBeLessThanOrEqual(metrics.limit + 1);
        }
        if (process.env.PHASE11_QA)
          await page.screenshot({
            path: process.env.PHASE11_QA + "/" + width + "-" + name + ".png",
            animations: "disabled",
          });
      }
      await page.goto("/");
      await check("01-welcome", ".welcome__skip", true);
      await page.getByRole("button", { name: "Start quick check" }).click();
      await check("02-placement", ".answers button:last-child", true);
      await page.getByText("Skip to Home").click();
      await page.getByRole("link", { name: "Choose an opening" }).click();
      await page.locator(".opening-unit").first().click();
      await check("03-home", ".unit .primary", true);
      await page.locator(".unit-row").first().click();
      await check("04-learn", ".lesson .board", true);
      await page.locator(".lessonhead button").first().click();
      const nav = page.locator(".primaryNav");
      await nav.getByText("Train").click();
      await check("05-train", ".hub-groups");
      await nav.getByText("Play").click();
      await check("06-play", ".play-setup__start", true);
      await nav.getByText("Analyze").click();
      await expect(page.locator(".stats")).toContainText("Depth");
      await page.locator("[data-square=e2]").click();
      await check("07-analysis", ".analysisPage .navigation", true);
      await page.goto("/#curriculum?module=F");
      await check("08-curriculum", ".curr-page .board", true);
      await page.getByLabel("Settings", { exact: true }).click();
      await check("09-settings", ".offline button");
      await page.keyboard.press("Escape");
      await expect(page.getByLabel("Settings", { exact: true })).toBeFocused();
      expect(failures).toEqual([]);
    });
  });
}
