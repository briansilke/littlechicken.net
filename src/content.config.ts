import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Each game is a folder in src/content/games named by its slug, which is its
// address on the site (littlechicken.net/<slug>/):
//   index.md    the game's page: its details in the front matter, its
//               description in the body
//   privacy.md  its privacy policy
//   support.md  its support page
// plus the images index.md names. A new game is a new folder.

const games = defineCollection({
  loader: glob({
    pattern: "*/index.md",
    base: "./src/content/games",
    generateId: ({ entry }) => entry.split("/")[0],
  }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      // One line for the games list and the page's description.
      tagline: z.string(),
      // Where the game sits in the games list, lowest first.
      order: z.number().int(),
      status: z.enum(["coming-soon", "available"]),
      // The App Store link, once the game is available.
      appStoreUrl: z.url().optional(),
      platforms: z.string(),
      supportEmail: z.email(),
      icon: image(),
      // Screens as an iPhone shows them; the first two stand on the home page.
      screenshots: z.array(
        z.object({ src: image(), title: z.string(), alt: z.string() }),
      ),
      features: z.array(z.object({ title: z.string(), text: z.string() })),
    }),
});

const gamePages = defineCollection({
  loader: glob({
    pattern: "*/{privacy,support}.md",
    base: "./src/content/games",
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updated: z.coerce.date(),
  }),
});

export const collections = { games, gamePages };
