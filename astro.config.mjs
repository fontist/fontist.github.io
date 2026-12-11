import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'
import mdx from '@astrojs/mdx'
import { unified } from '@astrojs/markdown-remark'
import tailwindcss from '@tailwindcss/vite'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'

export default defineConfig({
  integrations: [vue(), mdx()],
  markdown: {
    // VitePress rendered id'd headings with hover permalinks. rehype-slug
    // assigns stable ids; autolink-headings appends the visible anchor.
    // Astro 7's default Sätteri processor does not run rehype plugins, so
    // select the remark/rehype processor (the MDX integration extends it).
    processor: unified({
      rehypePlugins: [
        rehypeSlug,
        [
          rehypeAutolinkHeadings,
          {
            behavior: 'append',
            properties: {
              className: ['heading-anchor'],
              ariaLabel: 'Permalink to this section',
            },
            content: {
              type: 'element',
              tagName: 'span',
              properties: { className: ['heading-anchor-glyph'], ariaHidden: 'true' },
              children: [],
            },
          },
        ],
      ],
    }),
  },
  vite: {
    plugins: [tailwindcss()],
    server: {
      watch: {
        // vendor/ is fetched build input (the archive-public clone, the ~16k
        // per-style metadata files under vendor/metadata AND under the
        // vendor/archive-*/metadata checkouts, the manifest). The dev server's
        // file watcher would try to watch all of it and exhaust file
        // descriptors (EMFILE), crashing HMR. Nothing in vendor/ is read at
        // dev-serve time — gen-font-families reads it once at build. Production
        // (astro build) does not watch at all, so this is dev-only.
        ignored: ['**/vendor/**'],
      },
    },
  },
  output: 'static',
  site: 'https://www.fontist.org',
  build: {
    format: 'directory',
  },
})
