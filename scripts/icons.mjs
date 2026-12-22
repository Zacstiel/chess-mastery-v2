import { chromium } from "playwright";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
const browser = await chromium.launch({
  executablePath: ["/usr/bin/chromium", "/usr/bin/google-chrome"].find(
    existsSync,
  ),
});
try {
  const page = await browser.newPage();
  for (const [filename, size, mask] of [
    ["icon", 48, false],
    ["apple-touch-icon", 180, false],
    ["icon192", 192, false],
    ["icon512", 512, false],
    ["maskable192", 192, true],
    ["maskable512", 512, true],
  ]) {
    const url = await page.evaluate(
      async ({ svg, size, mask }) => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext("2d");
        const img = new Image();
        img.src = "data:image/svg+xml," + encodeURIComponent(svg);
        await img.decode();
        ctx.fillStyle = "#174d39";
        ctx.fillRect(0, 0, size, size);
        const pad = mask ? size * 0.055 : 0;
        ctx.drawImage(img, pad, pad, size - 2 * pad, size - 2 * pad);
        const px = ctx.getImageData(0, 0, size, size).data;
        for (let i = 0; i < size * size; i++) {
          if (px[4 * i + 3] !== 255) throw Error("Transparent launcher pixel");
          if (
            mask &&
            px[i * 4] > 26 &&
            Math.hypot(
              (i % size) + 0.5 - size / 2,
              Math.floor(i / size) + 0.5 - size / 2,
            ) >
              0.4 * size
          )
            throw Error("Unsafe maskable icon");
        }
        return canvas.toDataURL();
      },
      { svg: readFileSync("public/mark.svg", "utf8"), size, mask },
    );
    writeFileSync(
      "public/" + filename + ".png",
      Buffer.from(url.split(",")[1], "base64"),
    );
  }
} finally {
  await browser.close();
}
