// Checks the site's words and files before it's built:
// - every game folder has index.md, privacy.md and support.md
// - no copy uses the em dash (Little Chicken's house style)
// - no style leans on CSS that Chrome 86 (2020) lacks, as visitors still use
//   browsers that old and lost the animals to it
// - app-ads.txt has at least one record line, as the IAB spec requires
import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const problems = [];

const gamesDir = join(root, "src/content/games");
for (const slug of await readdir(gamesDir)) {
  if (!(await stat(join(gamesDir, slug))).isDirectory()) continue;
  for (const file of ["index.md", "privacy.md", "support.md"]) {
    try {
      await stat(join(gamesDir, slug, file));
    } catch {
      problems.push(`${slug} has no ${file}`);
    }
  }
}

async function* textFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* textFiles(path);
    else if (/\.(md|astro|css|ts|mjs|txt|svg)$/.test(entry.name)) yield path;
  }
}

// A line that only improves on an older one before it says so with "newer:".
const newerCss = [
  /^\s*aspect-ratio:/,
  /^\s*inset:/,
  /^\s*(margin|padding)-(inline|block):/,
  /\dcq[wh]/,
  /:is\(|:where\(|:has\(/,
];

for (const dir of ["src", "public", "scripts"]) {
  for await (const path of textFiles(join(root, dir))) {
    const lines = (await readFile(path, "utf8")).split("\n");
    lines.forEach((line, i) => {
      if (line.includes("\u2014")) {
        problems.push(`${path.slice(root.length)}:${i + 1} uses an em dash`);
      }
      if (
        /\.(astro|css)$/.test(path) &&
        newerCss.some((css) => css.test(line)) &&
        !lines[i - 1]?.includes("newer:")
      ) {
        problems.push(
          `${path.slice(root.length)}:${i + 1} uses CSS older browsers lack`,
        );
      }
    });
  }
}

const appAds = await readFile(join(root, "public/app-ads.txt"), "utf8");
const records = appAds
  .split("\n")
  .map((line) => line.replace(/#.*/, "").trim())
  .filter((line) => line.split(",").length >= 3);
if (records.length === 0) problems.push("app-ads.txt has no record line");

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("Content checks passed.");
