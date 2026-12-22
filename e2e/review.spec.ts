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
        if (process.env.PLAY_QA && ["self", "mainline"].includes(name))
          await page.screenshot({
            path: process.env.PLAY_QA + "/p9-" + name + width + ".png",
            animations: "disabled",
          });
        if (process.env.REVIEW_QA)
          await page.screenshot({
            path: process.env.REVIEW_QA + "/p8-" + name + width + ".png",
            animations: "disabled",
          });
      }
      await page.goto("/");
      await page.getByRole("button", { name: "Start quick check" }).click();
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
      const chips = page.locator(".rv-list button");
      await chips.first().click();
      await expect(chips.first()).toHaveAttribute("aria-pressed", "true");
      const sizes = await chips.evaluateAll((items) =>
        items.map((b) => [b.clientWidth, b.clientHeight]),
      );
      expect(sizes[0]).toEqual(sizes[1]);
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
      const bar = page.locator(".rv-board .review-evalbar");
      await expect(bar).toBeInViewport({ ratio: 1 });
      expect((await bar.boundingBox())!.width).toBe(12);
      expect(
        Math.abs(
          (await bar.boundingBox())!.height -
            (await page.locator(".rv-board .board").boundingBox())!.height,
        ),
      ).toBeLessThan(3);
      await shot("mainline");
      await button("Coach").click();
      await button("Show refutation").click();
      await expect(page.getByText("Qh4#", { exact: true })).toBeVisible();
      await shot("coach");
      await button("Exit line").click();
      await button("Retry this position").click();
      await expect(page.getByText("Find a better move")).toBeVisible();
      await shot("lab");
      for (const sq of ["g2", "g5"])
        await page.locator('[data-square="' + sq + '"]').click();
      await expect(page.getByRole("alert")).toContainText("not legal");
      await button("Get a hint").click();
      for (const sq of ["g2", "g4"])
        await page.locator('[data-square="' + sq + '"]').click();
      await expect(page.getByText(/Next review/)).toBeVisible();
      await button("Continue").click();
      await expect(page.getByText("Session complete")).toBeVisible();
      await button("Settings").click();
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        button("Export JSON").click(),
      ]);
      const path = await download.path();
      const data = JSON.parse(
        (await import("node:fs")).readFileSync(path, "utf8"),
      );
      expect(data.schemaVersion).toBe(5);
      expect(data.reviews.attempts[0].outcome).toBe("failed");
      expect(data.reviews.games[0].complete).toBe(true);
      await page.getByLabel("Import backup JSON file").setInputFiles(path);
      await expect(page.getByText("Backup restored.")).toBeVisible();
      await page.keyboard.press("Escape");
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await page.context().setOffline(true);
      await page.reload();
      await expect(button("Graph")).toBeVisible();
      await page.clock.setFixedTime(new Date(Date.now() + 11 * 60000));
      await page.goto("/#training");
      await expect(
        page.getByText("Retry a mistake from your games first."),
      ).toBeVisible();
      await page.getByText("Start Today's Training").click();
      await expect(page.getByText("Find a better move")).toBeVisible();
    });
  });

for (const version of [2, 3, 4])
  test(
    "preserve records when upgrading database v" + version,
    async ({ page }) => {
      await page.goto("/icon192.png");
      await page.evaluate(
        (version) =>
          new Promise<void>((resolve, reject) => {
            const req = indexedDB.open("chess-mastery-v2", version * 10);
            req.onupgradeneeded = () => {
              const db = req.result;
              for (const name of [
                "sessions",
                "profiles",
                "attempts",
                "reviews",
                "progress",
                "puzzlePacks",
                "puzzles",
                "puzzleProfile",
                "puzzleLogs",
                ...(version >= 3
                  ? [
                      "reviewGames",
                      "reviewPositions",
                      "mistakeCards",
                      "mistakeAttempts",
                    ]
                  : []),
                ...(version >= 4
                  ? [
                      "sparringGames",
                      "sparringProfile",
                      "endgameProgress",
                      "endgameAttempts",
                      "endgameSessions",
                    ]
                  : []),
              ]) {
                const store = db.createObjectStore(name, {
                  keyPath:
                    name === "progress" || name === "reviews"
                      ? "lessonId"
                      : "id",
                  autoIncrement: name === "attempts" || name === "puzzleLogs",
                });
                if (name === "reviewPositions")
                  store.put({ id: "sentinel", gameId: "existing" });
                if (name === "sessions")
                  store.put({ id: "board", moves: ["e4"], cursor: 1 });
                if (name === "puzzleProfile")
                  store.put({ id: "main", rating: 1337 });
              }
            };
            req.onsuccess = () => {
              req.result.close();
              resolve();
            };
            req.onerror = () => reject(req.error);
          }),
        version,
      );
      await page.goto("/#review");
      await expect(page.getByText("Learn from your games")).toBeVisible();
      const state = await page.evaluate(
        () =>
          new Promise((resolve, reject) => {
            const req = indexedDB.open("chess-mastery-v2");
            req.onsuccess = () => {
              const db = req.result;
              const tx = db.transaction([
                "sessions",
                "puzzleProfile",
                "reviewPositions",
                "mistakeCards",
                "sparringGames",
                "endgameProgress",
                "curriculumProgress",
                "curriculumAttempts",
              ]);
              const pos = tx.objectStore("reviewPositions").get("sentinel");
              const board = tx.objectStore("sessions").get("board"),
                puzzles = tx.objectStore("puzzleProfile").get("main");
              tx.oncomplete = () => {
                resolve([
                  db.version,
                  board.result.cursor,
                  puzzles.result.rating,
                  pos.result?.gameId,
                ]);
                db.close();
              };
            };
            req.onerror = () => reject(req.error);
          }),
      );
      expect(state).toEqual([
        50,
        1,
        1337,
        version >= 3 ? "existing" : undefined,
      ]);
    },
  );
