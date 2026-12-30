# CLAUDE.md

littlechicken.net: Little Chicken's games website (Brian Silke's games label). See README.md for commands, adding a game and deploying.

## Working rules

- Australian English in all copy, no em dashes (`npm run check:content` fails on one). Headings are labels.
- Each game's privacy policy says only what the game really does. When a game changes what it collects, its policy and `updated` date change before the app update ships. Brian approves any change to a policy's or support page's wording before it's pushed.
- The repo is public: never commit drafts Brian hasn't approved, secrets or anything private.
- Run `npm test` before pushing. Push to `main` deploys.
- The site loads nothing from other websites: no analytics, fonts or scripts from elsewhere (the website privacy notice says so).

## Gotchas

- Astro's `astro preview` daemonises when it detects an AI agent; `npm run preview` passes `--ignore-lock` to keep it in the foreground (as Playwright needs).
- TypeScript stays on 6: `@astrojs/check` 0.9.12 accepts only 5 or 6.
- `public/apple-touch-icon.png` is rendered from `public/favicon.svg` by `node scripts/render-touch-icon.mjs`; run it after changing the mark (and `src/components/ChickMark.astro` to match).
- Links end in a slash (`/logic-farm/privacy/`): GitHub Pages serves folders' `index.html` there without a redirect.
- `astro.config.mjs` turns CSS minifying off: Vite's minifier breaks `animation-timeline` and drops the unprefixed `backdrop-filter` (a test checks both reach the browser).
- The site works in browsers back to Chrome 86 (2020): a visitor on one lost every animal to `aspect-ratio` and container units. `npm run check:content` fails on the newer CSS that did it; anything newer only improves on a line that works without it. Test big layout changes in an old Chromium build.
- Anything that moves asks `canMove()` (`src/scripts/motion.ts`), and CSS animations stop for `prefers-reduced-motion` and, if they never end, `[data-still]`. Pieces that rise on scrolling move but never fade, so text keeps its contrast.
- `public/share.png` is a picture of the home page: run `node scripts/render-share-image.mjs` after changing the farm.
