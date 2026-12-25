import { expect, test } from "@playwright/test";
for (const [width, height] of [
  [390, 844],
  [1366, 768],
])
  test.describe("Italian " + width, () => {
    test.use({
      viewport: { width, height },
      isMobile: width === 390,
      hasTouch: width === 390,
    });
    test("daily line needs only board moves", async ({ page }) => {
      const q = (s: string) => page.locator(s);
      await page.goto("/");
      await page.getByText("Skip to Home").click();
      await page.getByText("Start Today's Training").click();
      await expect(q(".it-board")).toBeInViewport({ ratio: 1 });
      const board = await q(".it-board").boundingBox();
      for (const m of ["e2e4", "g1f3", "f1c4", "d2d3", "e1g1", "c2c3"]) {
        await expect(q(".it-turn")).toContainText("White to move");
        for (const s of m.match(/../g)!)
          await q("[data-square=" + s + "]")[width === 390 ? "tap" : "click"]();
        await expect(q(".it-turn")).not.toContainText("Black to move");
        expect(await q(".it-board").boundingBox()).toEqual(board);
        await page.waitForTimeout(230);
        if (m === "e2e4" && process.env.IT_QA)
          await page.screenshot({
            path: process.env.IT_QA + "/after-" + width + ".png",
          });
      }
      await expect(q(".it-panel")).toContainText("Line complete");
    });
  });
