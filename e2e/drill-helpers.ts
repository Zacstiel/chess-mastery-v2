import { expect, type Page } from "@playwright/test";
import { Chess } from "chess.js";
import { drillIndex, drills, loadDrillModule } from "../src/drills";
import { initial } from "../src/training";
import { scan } from "../src/scan";
import { strategy } from "../src/strategy";
import { risk } from "../src/blunder";
export async function solve(page: Page, id: string) {
  await loadDrillModule(drillIndex[id].module);
  const d = drills[id];
  const questions =
    d.module === "blunder" ? risk(d) : [...strategy(d), ...scan(d, initial)];
  for (const q of questions)
    await page
      .locator(".scan")
      .getByRole("button", { name: q.right, exact: true })
      .click();
  if (d.module === "calculation") {
    await page.getByText("Type SAN").click();
    await page.getByLabel("SAN variation").fill(d.line.join(" "));
    await page.getByText("Submit", { exact: true }).click();
  } else {
    const m = new Chess(d.fen + " 0 1").move(d.line[0]);
    for (const sq of [m.from, m.to])
      await page.locator('[data-square="' + sq + '"]').click();
  }
  await expect(page.locator(".coach")).toBeVisible();
  await page.locator(".bottom .primary").click();
}
