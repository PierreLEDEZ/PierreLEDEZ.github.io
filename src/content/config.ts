import { defineCollection, z } from 'astro:content';

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    ctx: z.string(),
    tags: z.array(z.string()),
    github: z.string().optional().default(''),
    link: z.string().optional().default(''),
    image: z.string().optional().default(''),
    order: z.number(),
    lang: z.enum(['en', 'fr']),
    alternateSlug: z.string().optional().default(''),
    personal: z.boolean().optional().default(false),
    // Forces the parcel's size in the projects grid: "wide" (2 columns), "tall"
    // (2 rows) or "small" (1 cell). Without it, parcelles.js alternates wide/tall
    // for projects with an image. Write the same value in both languages.
    shape: z.enum(['wide', 'tall', 'small']).optional(),
    // Set to false to hide a project from the site entirely (list + detail
    // page). Coupled across languages via alternateSlug — see src/lib/projects.ts.
    published: z.boolean().optional().default(true),
  }),
});

export const collections = { projects };
