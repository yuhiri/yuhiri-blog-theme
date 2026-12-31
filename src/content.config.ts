import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const postsCollection = defineCollection({
  loader: glob({ pattern: "**/*.md*", base: "./content/posts" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      author: z.string(),
      authorLink: z.url().optional(),
      date: z.date(),
      category: z.string().nullish(),
      description: z.string().nullish(),
      keywords: z
        .string()
        .transform((value) =>
          value
            .split(/[,，]/)
            .map((keyword) => keyword.trim())
            .filter(Boolean),
        )
        .nullish(),
      tags: z.array(z.string()).nullish(),
      cover: z.union([z.url(), z.string().startsWith("/"), image()]).nullish(),
      draft: z.boolean().optional().default(true),
      comment: z.boolean().optional().default(false),
    }),
});

// const specsCollection = defineCollection({
//   loader: glob({ pattern: "**/*.md", base: "./content/specs" }),
// });

const pagesCollection = defineCollection({
  loader: glob({ pattern: "*.{md,mdx}", base: "./content/pages" }),
  schema: z.object({
    title: z.string(),
    draft: z.boolean().optional(),
    description: z.string().nullish(),
    prose: z.boolean().default(true),
    comment: z.boolean().optional().default(false),
  }),
});

export const collections = {
  posts: postsCollection,
  // specs: specsCollection,
  pages: pagesCollection,
} as unknown;
