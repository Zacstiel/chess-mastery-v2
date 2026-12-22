import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
test("restore v1–v5 and reject partial v5 before touching the board", async ({
  page,
}) => {
  await page.goto("/#analysis");
  const settings = page.getByRole("button", { name: "Settings", exact: true });
  await settings.click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByText("Export JSON").click(),
  ]);
  const data = JSON.parse(readFileSync(await download.path(), "utf8"));
  const restore = (file: unknown) =>
    page
      .getByLabel("Import backup JSON file")
      .setInputFiles({
        name: "backup.json",
        mimeType: "application/json",
        buffer: Buffer.from(JSON.stringify(file)),
      });
  const moves = ["e4", "e5", "Nf3", "Nc6", "Bb5"];
  for (const version of [1, 2, 3, 4, 5]) {
    await restore({
      ...data,
      schemaVersion: version,
      session: {
        ...data.session,
        moves: moves.slice(0, version),
        cursor: version,
      },
      curriculum: version === 5 ? data.curriculum : undefined,
      play: version >= 4 ? data.play : undefined,
      reviews: version >= 3 ? data.reviews : undefined,
      puzzles: version >= 2 ? data.puzzles : undefined,
    });
    await expect(page.getByText("Backup restored.")).toBeVisible();
    await expect(page.locator(".move-history__move.is-current")).toHaveText(
      moves[version - 1],
    );
  }
  await restore({ ...data, curriculum: undefined });
  await expect(page.getByText(/Curriculum data is missing/)).toBeVisible();
  await page.reload();
  await expect(page.locator(".move-history__move.is-current")).toHaveText(
    "Bb5",
  );
});
