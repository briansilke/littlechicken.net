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

The home page lists it, and its three pages are built from the folder. `npm test` fails if a game is missing a page.

## app-ads.txt

`public/app-ads.txt` is served at the root of the domain, where AdMob looks for it: the App Store's Marketing URL for each app is on littlechicken.net. One file covers every app under the one AdMob account: its line is Google's, with the account's publisher ID (`pub-9965959188026522`). AdMob checks it once an app is linked to its App Store listing, within 24 hours.

## Deploying

Every push to `main` runs `.github/workflows/site.yml`, which checks and builds the site, then deploys that build to GitHub Pages. Pull requests run the checks only. The repo is public, so its Actions minutes are free.

The domain's DNS is at GoDaddy: the root has A and AAAA records to GitHub Pages, `www` a CNAME to `briansilke.github.io`, and mail stays with Microsoft 365.
