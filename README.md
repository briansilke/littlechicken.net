# littlechicken.net

The website of Little Chicken, Brian Silke's games label: a page, a privacy policy and a support page for each game, and the `app-ads.txt` that Google AdMob reads for every app. Built with [Astro](https://astro.build) as a static site and hosted on GitHub Pages at https://littlechicken.net.

## Commands

| Command          | What it does                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------- |
| `npm ci`         | Installs exactly what `package-lock.json` lists                                                         |
| `npm run dev`    | Serves the site at http://localhost:4321 while you edit                                                 |
| `npm test`       | Formatting, type and content checks, the build, then Playwright with axe at a desktop and a phone width |
| `npm run build`  | Builds the site into `dist/`                                                                            |
| `npm run format` | Formats everything with Prettier                                                                        |

Playwright needs its browser once: `npx playwright install chromium`.

## Adding a game

Make a folder in `src/content/games/` named by the game's address (`littlechicken.net/<folder>/`), holding:

- `index.md`: the game's details in its front matter (name, tagline, order in the list, status, App Store link once it's out, platforms, support email, icon and screenshots) and its description in the body. The schema is in `src/content.config.ts`.
- `privacy.md` and `support.md`: its privacy policy and support page, each with a title, description and the date it was last updated.
- its icon and screenshots.

The page draws each screenshot in a phone and each of the front matter's `features` as a panel. A game can also have a logo and sections of its own, named in `extras` in `src/pages/[game]/index.astro`, as Logic Farm has its puzzle and animal cards (`src/components/logic-farm/`).

The home page lists it, and its three pages are built from the folder. `npm test` fails if a game is missing a page.

## The farm

The home page's farm is Logic Farm's own art, exported from the game's code into `src/assets/farm/`, with where each animal stands in `src/data/farm.ts`. Each `pose-*.webp` holds an animal in four parts, side by side (body, head, grinning head, what stands in front), so `<living-farm>` can move its head with the game's own motions (`src/scripts/farm-motion.ts`). When the game's art changes, export it again.

The interactive pieces are custom elements in plain TypeScript, each beside its markup: `<living-farm>`, `<page-controls>`, `<screen-show>`, `<flip-card>` and `<farm-puzzle>`. The puzzle is made for the site, not one of the game's levels: its rules, clues and hints are in `src/data/puzzle.ts`, and a test checks it has one solution.

All of it respects Reduce Motion and the page's Pause motion button (`src/scripts/motion.ts`).

The sounds in `src/assets/sounds/` are the game's, all CC0: by Kenney, and by felix.blume, esperar, manofham, qubodup, Rudmer_Rotteveel and WavJunction.com on Freesound. They play only when a visitor taps something (`src/scripts/sound.ts`), and the header's button turns them off.

The fonts, Fredoka and Nunito (SIL Open Font License 1.1), come from npm (`@fontsource-variable`) and are served from this site.

`public/share.png`, the picture shown when a link is shared, is taken from the home page by `node scripts/render-share-image.mjs` while `npm run preview` runs.

## app-ads.txt

`public/app-ads.txt` is served at the root of the domain, where AdMob looks for it: the App Store's Marketing URL for each app is on littlechicken.net. One file covers every app under the one AdMob account: its line is Google's, with the account's publisher ID (`pub-9965959188026522`). AdMob checks it once an app is linked to its App Store listing, within 24 hours.

## Deploying

Every push to `main` runs `.github/workflows/site.yml`, which checks and builds the site, then deploys that build to GitHub Pages. Pull requests run the checks only. The repo is public, so its Actions minutes are free.

The domain's DNS is at GoDaddy: the root has A and AAAA records to GitHub Pages, `www` a CNAME to `briansilke.github.io`, and mail stays with Microsoft 365.
