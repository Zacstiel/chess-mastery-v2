import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { test, expect, type Page } from "@playwright/test";

async function checkLayout(page: Page, maxWidth: number) {
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(maxWidth);
}

async function saveQaShot(page: Page, filename: string, maxWidth: number) {
  await checkLayout(page, maxWidth);
  const dir = process.env.CURRICULUM_QA;
  if (dir) {
    mkdirSync(dir, { recursive: true });
    await page.screenshot({
      path: join(dir, filename),
      animations: "disabled",
    });
  }
}

const BATCH_3_MODULES = [
  ["F", "Positional Chess"],
  ["G", "Middlegame Planning"],
  ["H", "Calculation"],
  ["I", "Endgame Mastery"],
  ["J", "Competitive Play"],
] as const;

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

      // 1. Complete 5-step placement on / (5/5 credits Modules A & B via Placement)
      await page.goto("/");
      await page.getByRole("button", { name: "Start quick check" }).click();
      for (const i of [0, 2, 0, 0, 1]) {
        await page.locator(".answers button").nth(i).click();
        await page.locator(".bottom button").click();
      }

      // 2. Assert Home has Start Today's Training in viewport
      await expect(page.locator(".train-link")).toBeVisible();
      await expect(page.getByText("Start Today's Training")).toBeInViewport({
        ratio: 1,
      });
      await checkLayout(page, width);

      // 3. Navigate #train -> #curriculum
      await page.locator(".train-link").click();
      await expect(page).toHaveURL(/#train$/);
      const openModules = page.getByRole("link", {
        name: "Open Modules A–J →",
      });
      await expect(openModules).toBeVisible();
      await openModules.click();
      await expect(page).toHaveURL(/#curriculum$/);

      // 4. Verify all 10 Modules A–J are ready and Placement credit on Modules A & B
      await expect(page.getByText("Coming in Batch 3")).toHaveCount(0);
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
      for (const [code, title] of BATCH_3_MODULES) {
        await expect(cards.getByRole("heading", { name: title })).toBeVisible();
        await expect(
          page.getByRole("button", { name: `Open Module ${code}: ${title}` }),
        ).toBeVisible();
      }
      await saveQaShot(
        page,
        width === 390 ? "hub-mobile.png" : "hub-desktop.png",
        width,
      );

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
      await page.getByRole("button", { name: /Start Guided practice/ }).click();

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
      await checkLayout(page, width);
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
      await checkLayout(page, width);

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
        await checkLayout(page, width);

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

test.describe("Curriculum Batch 3 mobile flows", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });

  test("Module F1 Guided (Nd5) and offline reload", async ({
    page,
    context,
  }) => {
    test.setTimeout(60000);

    await page.goto("/#curriculum?module=F");
    await expect(page.locator(".curr-kicker")).toContainText("Module F");
    await expect(page.locator(".curr-lesson-tab.is-active")).toContainText(
      /^F1\b/,
    );
    await expect(page.locator(".curr-turn strong")).toHaveText(
      "Outposts & Strong Squares",
    );

    await page
      .locator(".curr-stepper")
      .getByRole("button", { name: "Guided", exact: true })
      .click();
    await expect(page.locator(".curr-turn strong")).toHaveText(
      "Guided practice",
    );

    // Guided F1: Nd5 (c3 -> d5)
    await page.locator('[data-square="c3"]').click();
    await page.locator('[data-square="d5"]').click();
    await expect(page.locator(".curr-objective")).toHaveText("Solved");
    await expect(page.locator(".curr-feedback.is-success")).toContainText(
      "Nd5 is best.",
    );
    await saveQaShot(page, "module-f-mobile.png", 390);

    // Ensure service worker controls page and caches Module F chunks before going offline
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) {
        await new Promise<void>((resolve) => {
          navigator.serviceWorker.addEventListener(
            "controllerchange",
            () => resolve(),
            { once: true },
          );
        });
      }
    });
    await page.reload();
    await expect(page.locator(".curr-turn strong")).toHaveText(
      "Outposts & Strong Squares",
    );

    await context.setOffline(true);
    try {
      await page.reload();
      await expect(page.locator(".curr-kicker")).toContainText("Module F");
      await expect(page.locator(".curr-lesson-tab.is-active")).toContainText(
        /^F1\b/,
      );
      await expect(page.locator(".curr-turn strong")).toHaveText(
        "Outposts & Strong Squares",
      );
      await checkLayout(page, 390);
    } finally {
      await context.setOffline(false);
    }
  });

  test("Skills drawer and Daily Director due curriculum review routing on Home", async ({
    page,
  }) => {
    test.setTimeout(60000);

    // 1. Seed a completed placement on / and a due F1 card in curriculumProgress
    await page.goto("/");
    await page.getByRole("button", { name: "Start quick check" }).click();
    for (const i of [0, 2, 0, 0, 1]) {
      await page.locator(".answers button").nth(i).click();
      await page.locator(".bottom button").click();
    }
    await expect(page.locator(".train-link")).toBeVisible();

    await page.evaluate(async () => {
      const now = Date.now();
      await new Promise<void>((resolve, reject) => {
        const req = indexedDB.open("chess-mastery-v2");
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction("curriculumProgress", "readwrite");
          tx.objectStore("curriculumProgress").put({
            id: "F1",
            module: "F",
            completed: true,
            testedOut: false,
            independentClean: 1,
            transferClean: 1,
            attempts: 2,
            updatedAt: now - 120_000,
            dueAt: now - 60_000,
          });
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
          tx.onerror = () => {
            db.close();
            reject(tx.error);
          };
        };
        req.onerror = () => reject(req.error);
      });
    });

    // 2. Reload Home and verify Daily Director reason & Skills drawer
    await page.reload();
    await expect(
      page.getByText(/Review Module F: Positional Chess/),
    ).toBeVisible();
    await saveQaShot(page, "home-mobile.png", 390);

    await page.locator('button:has-text("Skills")').click();
    const dialog = page.locator("dialog.details__dialog[open]");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Curriculum (A–J)")).toBeVisible();
    await expect(dialog.getByText(/1 due/)).toBeVisible();
    await saveQaShot(page, "skills-mobile.png", 390);

    await dialog.getByRole("button", { name: /Review Module F/ }).click();
    await expect(page).toHaveURL(/#curriculum\?module=F&review=1/);
    await expect(page.locator('.curr-step[aria-current="step"]')).toHaveText(
      "Transfer",
    );
    await expect(page.locator(".curr-turn strong")).toHaveText(
      "Transfer test (unseen)",
    );

    // 3. Return to Home and verify Start Today's Training routes to the due review
    await page.goto("/");
    await expect(
      page.getByText(/Review Module F: Positional Chess/),
    ).toBeVisible();
    await page.getByRole("button", { name: /Start Today's Training/ }).click();
    await expect(page).toHaveURL(/#curriculum\?module=F&review=1/);
    await expect(page.locator('.curr-step[aria-current="step"]')).toHaveText(
      "Transfer",
    );
  });
});
