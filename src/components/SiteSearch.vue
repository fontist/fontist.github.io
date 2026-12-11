<script setup lang="ts">
// Pagefind-backed search with autocomplete. The index and UI assets are
// generated after `astro build` by the `pagefind --site dist` step; this
// component loads them lazily so the static build does not depend on them.
// If the assets are absent (plain `astro dev`), the search box stays hidden
// rather than throwing.

import { onMounted, ref } from 'vue'

const root = ref<HTMLElement | null>(null)
const failed = ref(false)

interface PagefindUIOptions {
  element: HTMLElement
  showSubResults?: boolean
  showImages?: boolean
  resetStyles?: boolean
  excerptLength?: number
  translations?: Record<string, string>
}

declare global {
  interface Window {
    PagefindUI?: new (options: PagefindUIOptions) => unknown
  }
}

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-pagefind-ui-script]`)
    if (existing) {
      if (existing.dataset.loaded === 'true') resolve()
      else {
        existing.addEventListener('load', () => resolve(), { once: true })
        existing.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), { once: true })
      }
      return
    }
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.dataset.pagefindUiScript = 'true'
    script.addEventListener('load', () => {
      script.dataset.loaded = 'true'
      resolve()
    })
    script.addEventListener('error', () => reject(new Error(`Failed to load ${src}`)), { once: true })
    document.head.appendChild(script)
  })
}

function loadStylesheet(href: string): void {
  if (document.querySelector('link[data-pagefind-ui-style]')) return
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = href
  link.dataset.pagefindUiStyle = 'true'
  document.head.appendChild(link)
}

onMounted(async () => {
  if (!root.value) return
  try {
    loadStylesheet('/pagefind/pagefind-ui.css')
    await loadScript('/pagefind/pagefind-ui.js')
    if (!window.PagefindUI) throw new Error('PagefindUI not available')
    new window.PagefindUI({
      element: root.value,
      showSubResults: true,
      showImages: false,
      resetStyles: false,
      excerptLength: 20,
      translations: {
        placeholder: 'Search fonts, formulas, guides…',
        zero_results: 'No results for “[SEARCH_TERM]”',
      },
    })
    root.value.classList.add('is-ready')
  } catch {
    failed.value = true
    root.value?.classList.add('is-unavailable')
  }
})
</script>

<template>
  <div
    ref="root"
    class="site-search"
    :class="{ 'is-failed': failed }"
    data-pagefind-ignore
  ></div>
</template>
