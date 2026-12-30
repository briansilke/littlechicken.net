// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

// A static site on GitHub Pages at the root of littlechicken.net, so no
// `base`. Pages are folders with index.html, linked with a trailing slash,
// which is how GitHub Pages serves them without a redirect.
export default defineConfig({
  site: "https://littlechicken.net",
  trailingSlash: "always",
  // Styles go inside each page. In files of their own, whose names change with
  // their content, a page a browser had saved from before a deploy asked for
  // one that was gone, and showed without its styles.
  build: { format: "directory", inlineStylesheets: "always" },
  compressHTML: true,
  integrations: [sitemap()],
  // Vite's CSS minifier (Lightning CSS) folds animation-timeline into the
  // animation shorthand, which browsers reject, and drops the unprefixed
  // backdrop-filter, so the styles ship as written. GitHub Pages compresses
  // them on the way.
  vite: { build: { cssMinify: false } },
});
