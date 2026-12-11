// Client-side document enhancements lost in the VitePress → Astro migration:
// code-copy buttons on Markdown code blocks. VitePress added these itself;
// Astro's Markdown renderer does not, so this script decorates every <pre>
// inside <main>, including blocks from Vue islands that hydrate later.
//
// Usage: imported once from DefaultLayout.astro.

import { copyTextToClipboard } from '../lib/clipboard'

const COPY_BUTTON_CLASS = 'code-copy-btn'

function enhancePre(pre: HTMLPreElement): void {
  if (pre.dataset.copyEnhanced === 'true') return
  if (pre.closest('[data-no-code-copy]')) return
  pre.dataset.copyEnhanced = 'true'

  const wrapper = document.createElement('div')
  wrapper.className = 'code-block'
  pre.parentNode?.insertBefore(wrapper, pre)
  wrapper.appendChild(pre)

  const button = document.createElement('button')
  button.type = 'button'
  button.className = COPY_BUTTON_CLASS
  button.textContent = 'Copy'
  button.setAttribute('aria-label', 'Copy code to clipboard')
  button.addEventListener('click', () => {
    const code = pre.querySelector('code')
    const text = code?.textContent ?? pre.textContent ?? ''
    copyTextToClipboard(text)
      .then(() => {
        button.textContent = 'Copied'
        button.classList.add('is-copied')
        window.setTimeout(() => {
          button.textContent = 'Copy'
          button.classList.remove('is-copied')
        }, 2000)
      })
      .catch(() => {
        button.textContent = 'Copy failed'
        window.setTimeout(() => {
          button.textContent = 'Copy'
        }, 2000)
      })
  })

  wrapper.appendChild(button)
}

function enhance(root: ParentNode = document): void {
  root.querySelectorAll<HTMLPreElement>('main pre').forEach(enhancePre)
}

function boot(): void {
  enhance()

  // Vue islands hydrate after the initial HTML parse, so code blocks may
  // appear later. Re-scan when the DOM changes; the data-flag makes this
  // idempotent, and rAF coalescing keeps a busy page from re-scanning on
  // every mutation.
  let scheduled = false
  const schedule = (): void => {
    if (scheduled) return
    scheduled = true
    window.requestAnimationFrame(() => {
      scheduled = false
      enhance()
    })
  }
  const observer = new MutationObserver(schedule)
  observer.observe(document.body, { childList: true, subtree: true })
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true })
} else {
  boot()
}
