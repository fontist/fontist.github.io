// Guide topic metadata — the structured data for /guide.
// The actual long-form content lives in src/content/guide/{slug}.mdx.

export type TopicCategory = 'getting-started' | 'workflow' | 'typography' | 'legal'

export interface GuideTopic {
  slug: string
  title: string
  blurb: string
  category: TopicCategory
  readingMinutes: number
  featured?: boolean
  related?: string[]   // slugs of related topics
  fileExists?: boolean  // markdown exists for this topic (set at runtime)
}

export const GUIDE_TOPICS: GuideTopic[] = [
  {
    slug: 'installation',
    title: 'Installing Fontist',
    blurb: 'Set up Fontist on Linux, macOS, and Windows — Ruby gem, standalone binary, .deb/.rpm, or GitHub Actions — and fetch the formula registry.',
    category: 'getting-started',
    readingMinutes: 4,
    related: ['usage', 'what-is-formula', 'create-formula'],
  },
  {
    slug: 'usage',
    title: 'Using Fontist',
    blurb: 'Install fonts and whole formulas, read status and list output, pin fonts with manifests, wire up fontconfig, and understand supported archives.',
    category: 'getting-started',
    readingMinutes: 7,
    related: ['installation', 'formula-structure', 'private-repositories'],
  },
  {
    slug: 'what-is-formula',
    title: 'What is a Formula?',
    blurb: 'The fundamental concept behind Fontist — a recipe file that describes where to find fonts, how to verify them, and what they include.',
    category: 'getting-started',
    readingMinutes: 4,
    featured: true,
    related: ['formula-structure', 'choosing-formula', 'create-formula'],
  },
  {
    slug: 'choosing-formula',
    title: 'Choosing a Formula',
    blurb: 'When multiple formulas ship the same font family — Google, macOS, SIL — how do you pick which one to install?',
    category: 'getting-started',
    readingMinutes: 5,
    related: ['what-is-formula', 'formula-structure'],
  },
  {
    slug: 'create-formula',
    title: 'Creating a Formula',
    blurb: 'Write your own formula.yaml to package private fonts, custom distributions, or organization-internal type libraries.',
    category: 'workflow',
    readingMinutes: 8,
    related: ['formula-structure', 'private-repositories'],
  },
  {
    slug: 'formula-structure',
    title: 'Formula Structure Reference',
    blurb: 'The full anatomy of a formula file — every field of the v5 JSON schema, the v6 font-metadata extension, and where the schemas are published.',
    category: 'workflow',
    readingMinutes: 10,
    related: ['what-is-formula', 'create-formula', 'usage'],
  },
  {
    slug: 'static-and-variable-fonts',
    title: 'Static and Variable Fonts',
    blurb: 'Google formulas carry both static and variable sources — how fontist chooses which kind to install, and how to select it explicitly.',
    category: 'workflow',
    readingMinutes: 5,
    related: ['formula-structure', 'choosing-formula'],
  },
  {
    slug: 'private-repositories',
    title: 'Private Formula Repositories',
    blurb: 'Host formulas in a private Git repository so your organization can distribute fonts without exposing the formulas publicly.',
    category: 'workflow',
    readingMinutes: 4,
    related: ['create-formula', 'formula-structure'],
  },
]

export const TOPIC_BY_SLUG: Record<string, GuideTopic> =
  Object.fromEntries(GUIDE_TOPICS.map(t => [t.slug, t]))

export function findTopic(slug: string): GuideTopic | undefined {
  return TOPIC_BY_SLUG[slug]
}

export const CATEGORY_LABELS: Record<TopicCategory, string> = {
  'getting-started': 'Getting started',
  'workflow':        'Workflow',
  'typography':      'Typography',
  'legal':           'License & legal',
}

export function topicsByCategory(): Record<TopicCategory, GuideTopic[]> {
  const out: Record<TopicCategory, GuideTopic[]> = {
    'getting-started': [], workflow: [], typography: [], legal: [],
  }
  for (const t of GUIDE_TOPICS) out[t.category].push(t)
  return out
}