import { test, expect, type Page } from "@playwright/test";
import { networkInterfaces } from "node:os";
const square = (p: Page, name: string) =>
  p.locator('[data-square="' + name + '"]');
const current = (p: Page) => p.locator("[aria-current=step]");
test("keyboard, drag, branch, persistence and offline engine", async ({
  page,
  context,
}) => {
  await page.goto("/#analysis");
  await page.locator(".board").focus();
  for (const key of ["Enter", "ArrowUp", "ArrowUp", "Enter"])
    await page.keyboard.press(key);
  await expect(current(page)).toHaveText("e4");
  await square(page, "e7").dragTo(square(page, "e5"), { steps: 10 });
  await expect(current(page)).toHaveText("e5");
  await page.getByLabel("Previous move").click();
  await square(page, "c7").click();
  await square(page, "c5").click();
  await expect(current(page)).toHaveText("c5");
  await expect(page.locator(".history")).not.toContainText("e5");
  await page.getByText("Flip board").click();
  await expect(page.locator(".line b")).toHaveText(/[+-]?\d+\.\d+/);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    const deadline = Date.now() + 10000;
    while (Date.now() < deadline) {
      const cache = await caches.open("stockfish-engine");
      const [js, wasm] = await Promise.all([
        cache.match("/engine/stockfish.js"),
        cache.match("/engine/stockfish.wasm"),
      ]);
      if (js && wasm) return;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error("Engine cache was not warmed in time");
  });
  await context.setOffline(true);
  await page.reload();
  await expect(current(page)).toHaveText("c5");
  await expect(page.locator(".player").first()).toContainText("White");
  await expect(page.locator(".line b")).toHaveText(/[+-]?\d+\.\d+/);
  await page.getByText("New board").click();
  await page.getByText("Reset board").click();
  await expect(page.getByText("No moves yet")).toBeVisible();
});
test("worker failure and manual retry", async ({ page }) => {
  await page.route("**/engine/stockfish.js", (route) => route.abort(), {
    times: 1,
  });
  await page.goto("/#analysis");
  await page.getByText("Retry").click();
  await expect(page.locator(".line b")).toHaveText(/[+-]?\d+\.\d+/);
});
test.describe("mobile", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  test("HTTP without shared memory, tap and fast move changes", async ({
    page,
  }) => {
    const address = Object.values(networkInterfaces())
      .flat()
      .find((item) => item?.family === "IPv4" && !item.internal)?.address;
    await page.goto("http://" + address + ":4173/#analysis");
    expect(await page.evaluate(() => typeof SharedArrayBuffer)).toBe(
      "undefined",
    );
    await expect(page.locator(".line b")).toHaveText(/[+-]?\d+\.\d+/);
    await square(page, "d2").tap();
    await square(page, "d5").tap();
    await expect(page.getByText("No moves yet")).toBeVisible();
    for (const sq of ["d2", "d4", "d7", "d5", "g1", "f3"])
      await square(page, sq).tap();
    await expect(current(page)).toHaveText("Nf3");
    await expect(page.locator(".line b")).toHaveText(/[+-]?\d+\.\d+/);
    await expect(page.getByText("Flip board")).toBeInViewport();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(390);
  });
});
test("promotion selection, settings and legal move hints", async ({ page }) => {
  await page.goto("/#analysis");
  await page.getByRole("switch").click();
  await page.getByLabel("Settings").click();
  await page.getByText("Slate").click();
  await page.getByLabel("Close").click();
  await square(page, "a2").click();
  await expect(square(page, "a4").locator(":scope > div")).toHaveCSS(
    "background-image",
    /radial-gradient/,
  );
  for (const sq of [
    "a4",
    "h7",
    "h5",
    "a4",
    "a5",
    "h5",
    "h4",
    "a5",
    "a6",
    "h4",
    "h3",
    "a6",
    "b7",
    "h3",
    "g2",
    "b7",
    "a8",
  ])
    await square(page, sq).click();
  await expect(
    page.getByRole("dialog", { name: "Promote your pawn" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Queen" })).toBeFocused();
  await page.getByText("Knight").click();
  await expect(current(page)).toHaveText("bxa8=N");
  await page.reload();
  await expect(current(page)).toHaveText("bxa8=N");
  await expect(page.getByRole("switch")).toHaveAttribute(
    "aria-checked",
    "false",
  );
});
