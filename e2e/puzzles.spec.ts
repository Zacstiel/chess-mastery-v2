import { test, expect } from "@playwright/test";

for (const [width, height] of [
  [390, 844],
  [1366, 768],
])
  test.describe("Puzzles " + width, () => {
    test.use({
      viewport: { width, height },
      hasTouch: width === 390,
      isMobile: width === 390,
    });

    test("pack download, offline reload persistence, hints, and survival mode", async ({
      page,
      context,
    }) => {
      test.setTimeout(60000);

      async function shot(name: string) {
        await page.evaluate(async () => {
          await document.fonts.ready;
        });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);
        if (process.env.PUZZLE_QA) {
          await page.screenshot({
            path: process.env.PUZZLE_QA + "/p7-" + name + "-" + width + ".png",
            animations: "disabled",
          });
        }
      }

      await page.goto("/");
      await page.getByRole("button", { name: "Start quick check" }).click();
      for (const i of [0, 2, 0, 0, 1]) {
        await page.locator(".answers button").nth(i).click();
        await page.locator(".bottom button").click();
      }

      await expect(page.locator(".train-link")).toBeVisible();
      await expect(page.getByText("Start Today's Training")).toBeInViewport({
        ratio: 1,
      });
      await shot("home");

      await page.locator(".train-link").click();
      const openPuzzles = page.getByRole("button", { name: "Open puzzles" });
      await expect(openPuzzles).toBeVisible();
      await shot("hub");
      await openPuzzles.click();
      await expect(page).toHaveURL(/#puzzles$/);

      const starterEmptyBtn = page.getByRole("button", {
        name: "Download Starter Tactics (600–1000)",
      });
      await expect(starterEmptyBtn).toBeVisible();
      await expect(starterEmptyBtn).toBeEnabled();
      await starterEmptyBtn.click();

      await expect(page.locator(".board")).toBeVisible();
      await expect(page.locator(".puzzles-turn")).toContainText(
        /White to move|Black to move/,
      );
      await shot("solver");

      await page.getByRole("tab", { name: "Packs" }).click();
      const starterCard = page.locator(".pack-card", {
        hasText: "Starter Tactics",
      });
      await expect(starterCard.getByText("Offline ready")).toBeVisible();
      await shot("packs");

      await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await context.setOffline(true);

      try {
        await page
          .getByRole("button", { name: "Download Forks & Loose Pieces" })
          .click();
        await expect(page.locator('[role="alert"]')).toContainText(/offline/i);
        await expect(starterCard.getByText("Offline ready")).toBeVisible();

        await page.reload();
        await expect(page.locator(".board")).toBeVisible();
        await expect(page.locator(".puzzles-turn")).toContainText(
          /to move|Watch opponent/,
        );

        await page.getByRole("tab", { name: "Packs" }).click();
        await expect(page.locator('[role="alert"]')).toContainText(/offline/i);
        await expect(starterCard.getByText("Offline ready")).toBeVisible();

        await page.getByRole("tab", { name: "Play" }).click();
        await expect(page.locator(".puzzles-turn")).toContainText(
          /White to move|Black to move/,
        );

        for (let ply = 0; ply < 3; ply++) {
          const solved = await page
            .locator(".puzzles-feedback.is-success")
            .filter({ hasText: /Solved|Checkmate/ })
            .isVisible()
            .catch(() => false);
          if (solved) break;

          await expect(page.locator(".puzzles-turn")).toContainText(
            /White to move|Black to move/,
          );
          await page.getByRole("button", { name: "Hint", exact: true }).click();
          await expect(page.locator(".puzzles-feedback.is-hint")).toBeVisible();
          const cueSquares = page.locator(".board [data-square]").filter({
            has: page.locator('[style*="box-shadow"]'),
          });
          await expect(cueSquares).toHaveCount(1);
          const fromSq = await cueSquares.first().getAttribute("data-square");
          expect(fromSq).toBeTruthy();

          await page
            .getByRole("button", { name: "Show square", exact: true })
            .click();
          await expect(page.locator(".puzzles-feedback.is-hint")).toContainText(
            "Move the highlighted piece to the target square.",
          );
          await expect(cueSquares).toHaveCount(2);
          const bothSquares = await cueSquares.evaluateAll((els) =>
            els.map((el) => el.getAttribute("data-square")).filter(Boolean),
          );
          const toSq = bothSquares.find((sq) => sq !== fromSq);
          expect(toSq).toBeTruthy();

          await page.locator(`[data-square="${fromSq}"]`).click();
          await page.locator(`[data-square="${toSq}"]`).click();

          const queenPromo = page.getByRole("button", {
            name: "Queen",
            exact: true,
          });
          if (await queenPromo.isVisible().catch(() => false)) {
            await queenPromo.click();
          }

          await expect(
            page.locator(".puzzles-feedback.is-success"),
          ).toBeVisible();
          const doneNow = await page
            .locator(".puzzles-feedback.is-success")
            .filter({ hasText: /Solved|Checkmate/ })
            .isVisible()
            .catch(() => false);
          if (doneNow) break;
        }

        await expect(
          page.locator(".puzzles-feedback.is-success"),
        ).toContainText(/Solved|Checkmate/);
        await expect(page.locator(".puzzles-explanation")).toBeVisible();

        await page
          .getByRole("button", { name: "Survival", exact: true })
          .click();
        await expect(page.locator('[aria-label^="Survival "]')).toHaveAttribute(
          "aria-label",
          /3 lives remaining/,
        );
        await expect(page.locator(".puzzles-turn")).toContainText(
          /White to move|Black to move/,
        );
        await shot("survival");
      } finally {
        await context.setOffline(false);
      }
    });
  });
