import { test, expect } from "@playwright/test";

for (const [width, height] of [
  [390, 844],
  [1366, 768],
])
  test.describe("Curriculum " + width, () => {
    test.use({
      viewport: { width, height },
      hasTouch: width === 390,
      isMobile: width === 390,
    });

    test("placement credit, A1 stages, D1 test-out, and offline reload persistence", async ({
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
        if (process.env.CURRICULUM_QA) {
          await page.screenshot({
            path:
              process.env.CURRICULUM_QA + "/p10-" + name + "-" + width + ".png",
            animations: "disabled",
          });
        }
      }

      // 1. Complete 5-step placement on / (5/5 credits Modules A & B via Placement)
      await page.goto("/");
      for (const i of [0, 2, 0, 0, 1]) {
        await page.locator(".answers button").nth(i).click();
        await page.locator(".bottom button").click();
      }

      // 2. Assert Home has Start Today's Training in viewport
      await expect(page.locator(".train-link")).toBeVisible();
      await expect(page.getByText("Start Today's Training")).toBeInViewport({
        ratio: 1,
      });
      await shot("home");

      // 3. Navigate #train -> #curriculum
      await page.locator(".train-link").click();
      await expect(page).toHaveURL(/#train$/);
      const openModules = page.getByRole("link", {
        name: "Open Modules A–J →",
      });
      await expect(openModules).toBeVisible();
      await openModules.click();
      await expect(page).toHaveURL(/#curriculum$/);

      // 4. Verify 10 Modules A–J and Placement credit on Modules A & B
      const cards = page.locator(".curr-card");
      await expect(cards).toHaveCount(10);
      await expect(cards.locator(".curr-badge")).toHaveText([
        "A",
        "B",
        "C",
        "D",
        "E",
        "F",
        "G",
        "H",
        "I",
        "J",
      ]);
      await expect(cards.nth(0)).toContainText("Credited via Placement");
      await expect(cards.nth(1)).toContainText("Credited via Placement");
      await shot("hub");

      // 5. Open Module A and complete lesson A1 through all stages
      await page
        .getByRole("button", { name: "Open Module A: Fundamentals" })
        .click();

      // Overview
      await expect(page.locator(".curr-turn strong")).toHaveText(
        "Piece Value & Favorable Trades",
      );
      await page.getByRole("button", { name: /Interactive demo/ }).click();

      // Demo
      await page.getByRole("button", { name: "Step", exact: true }).click();
      await expect(page.locator(".curr-objective")).toHaveText("Step 1 of 1");
      await page
        .getByRole("button", { name: /Start Guided practice/ })
        .click();

      // Guided: common mistake O-O (e1 -> g1), Hint, then best Bxd5 (c4 -> d5)
      await page.locator('[data-square="e1"]').click();
      await page.locator('[data-square="g1"]').click();
      await expect(page.locator('[role="alert"]')).toBeVisible();
      await expect(
        page.getByRole("button", { name: /Show refutation/ }),
      ).toBeVisible();

      await page.getByRole("button", { name: "Hint", exact: true }).click();
      const guidedHint = page.locator(".curr-feedback.is-hint");
      await expect(guidedHint).toBeVisible();
      await expect(guidedHint).not.toContainText("Bxd5");

      await page.locator('[data-square="c4"]').click();
      await page.locator('[data-square="d5"]').click();
      await expect(page.locator(".curr-feedback.is-success")).toBeVisible();
      await expect(page.locator(".curr-explanation")).toBeVisible();
      await shot("lesson");
      await page
        .getByRole("button", { name: /Continue to Independent/ })
        .click();

      // Independent: Qxc4 (d5 -> c4)
      await expect(page.locator(".curr-objective")).toHaveText("Black to move");
      await page.locator('[data-square="d5"]').click();
      await page.locator('[data-square="c4"]').click();
      await expect(page.locator(".curr-feedback.is-success")).toBeVisible();
      await page.getByRole("button", { name: /Continue to Transfer/ }).click();

      // Transfer: Qxd5 (d4 -> d5)
      await expect(page.locator(".curr-objective")).toHaveText("White to move");
      await page.locator('[data-square="d4"]').click();
      await page.locator('[data-square="d5"]').click();
      await expect(page.locator(".curr-feedback.is-success")).toBeVisible();
      await expect(
        page.getByRole("button", { name: /Next lesson/ }),
      ).toBeVisible();

      // 6. Return to #curriculum, verify Module A progress, and Test out Module D
      await page.getByRole("button", { name: /All modules/ }).click();
      await expect(page).toHaveURL(/#curriculum$/);
      await expect(cards.nth(0).locator(".curr-pill")).toContainText(
        /1 \/ 3 lessons|Completed/,
      );

      await page
        .getByRole("button", {
          name: "Test out of Module D: Checkmating Patterns",
        })
        .click();
      await expect(page.locator(".curr-kicker")).toContainText(
        "Module D · Test out",
      );
      await expect(page.locator(".curr-turn strong")).toHaveText(
        "Test out · Transfer check",
      );
      await shot("testout");

      // D1 transfer checkmate: Rd1# (d8 -> d1)
      await page.locator('[data-square="d8"]').click();
      await page.locator('[data-square="d1"]').click();
      await expect(page.locator(".curr-feedback.is-success")).toContainText(
        "Checkmate!",
      );

      // 7. Offline reload persistence check
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await context.setOffline(true);

      try {
        await page.evaluate(() => {
          location.hash = "#curriculum";
        });
        await page.reload();

        await expect(
          page.getByRole("heading", { name: "Chess Curriculum" }),
        ).toBeVisible();
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBeLessThanOrEqual(width);

        await page
          .getByRole("button", { name: "Open Module A: Fundamentals" })
          .click();
        await expect(
          page.locator(".curr-lesson-tab.is-done", { hasText: /^A1\b/ }),
        ).toBeVisible();
      } finally {
        await context.setOffline(false);
      }
    });
  });
