// Renders public/apple-touch-icon.png (180 by 180) from the chick in
// public/favicon.svg, on the site's cream. Run after changing the mark:
// node scripts/render-touch-icon.mjs
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";

const svg = await readFile(
  new URL("../public/favicon.svg", import.meta.url),
  "utf8",
);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 180, height: 180 } });
await page.setContent(
  `<body style="margin:0;background:#fff8ec;display:grid;place-items:center;height:180px">
     <div style="width:140px;height:140px">${svg.replace("<svg ", '<svg width="140" height="140" ')}</div>
   </body>`,
);
await page.screenshot({
  path: new URL("../public/apple-touch-icon.png", import.meta.url).pathname,
});
await browser.close();
