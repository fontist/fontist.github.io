import { defineCollection, z } from 'astro:content'
import { glob } from 'astro/loaders'

// Astro 7 content-layer API: every collection uses a loader. Entries gained
// an `id` (slug-style path without extension) in place of `slug`.
const blog = defineCollection({
  loader: glob({ pattern: ['*.mdx', '*.md'], base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    date: z.union([z.string(), z.number(), z.date()]).transform(v =>
      v instanceof Date ? v.toISOString().slice(0, 10) : String(v)
    ),
    // Optional substantive-update date and hero/OG image override; both feed
    // the BlogPosting JSON-LD in src/lib/structured-data.ts.
    updated: z.union([z.string(), z.number(), z.date()]).transform(v =>
      v instanceof Date ? v.toISOString().slice(0, 10) : String(v)
    ).optional(),
    image: z.string().optional(),
    authors: z.array(z.string()).optional(),
  }),
})

// Nested articles (use-cases/*.mdx) must be included: the old VitePress route
// served /guide/use-cases/<slug>, and the previous glob only matched top-level
// files plus **/index, which silently 404'd every use-case article.
const guide = defineCollection({
  loader: glob({ pattern: ['**/*.mdx', '**/*.md'], base: './src/content/guide' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
})

// The guide landing page renders public/content/guide/index.md ("Font
// Concepts"), the content the pre-Astro GuideIndexPage rendered via marked.
// The file is kept in public/ because it is also served as a static asset;
// this collection renders it to HTML at build time.
const guideIntro = defineCollection({
  loader: glob({ pattern: ['index.md'], base: './public/content/guide' }),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
  }),
})

// The GitHub Actions integration page lives at the repo root
// (integrations/github-actions.md). It is a real source file, not a duplicate;
// this collection gives it an Astro route at /integrations/<slug>.
const integrations = defineCollection({
  loader: glob({ pattern: ['**/*.md', '**/*.mdx'], base: './integrations' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
})

const pages = defineCollection({
  loader: glob({ pattern: ['*.mdx', '*.md'], base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
})

const licenses = defineCollection({
  loader: glob({ pattern: ['*.mdx', '*.md'], base: './src/content/licenses' }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
  }),
})

export const collections = { blog, guide, guideIntro, integrations, pages, licenses }
