// Takes public/share.png (1200 by 630), the picture shown when a link to the
// site is shared, from the home page's farm. Run it while the built site is
// served: node scripts/render-share-image.mjs [address]
import { chromium } from "@playwright/test";

const address = process.argv[2] ?? "http://localhost:4321";
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  reducedMotion: "reduce",
});
await page.goto(address);
await page.addStyleTag({
  content: `
    .site-header, .lead, .actions, .hill { display: none !important }
    .hero { --end: 650 !important; height: 630px; padding: 3.5rem 0 0 !important }
    h1 { font-size: 5rem !important }`,
});
await page.evaluate(() => document.fonts.ready);
await page.screenshot({
  path: new URL("../public/share.png", import.meta.url).pathname,
});
await browser.close();
