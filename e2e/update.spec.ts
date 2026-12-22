import { test, expect } from "@playwright/test";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

test("waiting update preserves active board until the user chooses update", async ({
  page,
  request,
}) => {
  test.setTimeout(60000);
  let release = 1;
  const server = createServer(async (req, res) => {
    const path = req.url ?? "/";
    const asset = await request.get(path);
    res.setHeader(
      "Content-Type",
      asset.headers()["content-type"] ?? "application/octet-stream",
    );
    res.end(
      path === "/sw.js"
        ? (await asset.text()) + "\n// release " + release
        : await asset.body(),
    );
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const origin = "http://127.0.0.1:" + (server.address() as AddressInfo).port;
    await page.goto(origin + "/#analysis");
    const manifest = await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      return fetch("/manifest.webmanifest").then((r) => r.json());
    });
    expect(manifest.theme_color).toBe("#174d39");
    expect(manifest.background_color).toBe(manifest.theme_color);
    for (const purpose of ["any", "maskable"])
      for (const size of [192, 512])
        expect(manifest.icons).toContainEqual(
          expect.objectContaining({ purpose, sizes: size + "x" + size }),
        );
    for (const sq of ["d2", "d4"])
      await page.locator("[data-square=" + sq + "]").click();
    release++;
    await page.evaluate(async () => {
      const r = await navigator.serviceWorker.ready;
      await r.update();
    });
    await expect
      .poll(() =>
        page.evaluate(
          async () => !!(await navigator.serviceWorker.ready).waiting,
        ),
      )
      .toBe(true);
    await expect(page.getByText("Update now")).not.toBeVisible();
    await expect(page.locator(".move-history")).toContainText("d4");
    await page.locator(".primaryNav").getByText("Home").click();
    await expect(page.getByText("Update now")).toBeVisible();
    await Promise.all([
      page.waitForEvent("load"),
      page.getByText("Update now").click(),
    ]);
    await page.locator(".primaryNav").getByText("Analyze").click();
    await expect(page.locator(".move-history")).toContainText("d4");
  } finally {
    server.close();
    server.closeAllConnections();
  }
});
