/**
 * Content collections: reviews live as Markdown files in src/content/reviews, and this
 * schema checks every file at build time. A missing author or a rating of 7
 * fails the build instead of quietly showing up broken on the site.
 */
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const reviews = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/reviews" }),
  schema: z.object({
    author: z.string(),
    /** e.g. "Winter Park" or "Owner, Front Line Refinement". */
    context: z.string().optional(),
    rating: z.number().int().min(1).max(5).optional(),
    /**
     * Required on purpose, with no default: every review has to say whether it's a
     * real customer's words (false) or demo filler (true, shown as "Sample review").
     */
    sample: z.boolean(),
  }),
});

export const collections = { reviews };
