import { test, expect } from "@playwright/test";
const pgn = '[White "Alex"]\n[Black "River"]\n\n1. f3 e5 2. g4 Qh4# 0-1';
for (const width of [390, 1366])
  test.describe("Review " + width, () => {
    test.use({
      viewport: { width, height: width === 390 ? 844 : 768 },
      hasTouch: width === 390,
      isMobile: width === 390,
    });
    test("import, stop, resume and inspect a verified mate", async ({
      page,
    }) => {
      test.setTimeout(60000);
      const button = (name: string) =>
        page.getByRole("button", { name, exact: true });
      async function shot(name: string) {
        await page.evaluate(async () => {
          await document.fonts.ready;
        });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        if (process.env.REVIEW_QA)
          await page.screenshot({
            path: process.env.REVIEW_QA + "/p8-" + name + width + ".png",
            animations: "disabled",
          });
      }
      await page.goto("/");
      for (const i of [0, 2, 0, 0, 1]) {
        await page.locator(".answers button").nth(i).click();
        await page.locator(".bottom button").click();
      }
      await expect(page.getByText("Start Today's Training")).toBeInViewport({
        ratio: 1,
      });
      await shot("home");
      await page.goto("/#review");
      await page.locator("textarea").fill("1. e5");
      await button("Read PGN").click();
      await expect(page.getByRole("alert")).toBeVisible();
      if (width === 390) {
        await page.locator("textarea").fill(pgn);
        await button("Read PGN").click();
      } else
        await page.locator('input[type=file][accept=".pgn"]').setInputFiles({
          name: "match.pgn",
          mimeType: "text/plain",
          buffer: Buffer.from(pgn),
        });
      await expect(button("Review game")).toBeVisible();
      await shot("import");
      await button("Review game").click();
      await expect(button("Skip to analysis")).toBeInViewport();
      await shot("self");
      await button("Skip to analysis").click();
      await button("Cancel").click();
      await button("Resume analysis").click();
      await button("Graph").click({ timeout: 25000 });
      await expect(page.getByText(/White · .*local accuracy/)).toBeVisible();
      await page.reload();
      await button("Coach").click();
      await button("Next mistake").click();
      await button("Moves").click();
      await page.locator(".review-move").nth(2).click();
      await button("Coach").click();
      await button("Show refutation").click();
      await expect(page.getByText("Qh4#", { exact: true })).toBeVisible();
      await shot("coach");
      await button("Exit line").click();
      await button("Retry this position").click();
      await expect(page.getByText("Find a better move")).toBeVisible();
      await shot("lab");
      await button("Get a hint").click();
      for (const sq of ["g2", "g4"])
        await page.locator('[data-square="' + sq + '"]').click();
      await expect(page.getByText(/Next review/)).toBeVisible();
      await button("Continue").click();
      await expect(page.getByText("Session complete")).toBeVisible();
    });
  });
