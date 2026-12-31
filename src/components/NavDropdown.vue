<script setup lang="ts">
// NavDropdown — a grouped navigation menu for the primary bar. Used by
// Solutions and Registry so the bar stays short while every destination is
// one hover/click away. Mirrors the interaction model of DocsDropdown:
// pointer hover with a short close delay, click to toggle, Escape and
// outside-click to close.
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import type { NavGroup } from '../lib/site-ia'

const props = withDefaults(defineProps<{
  label: string
  groups: NavGroup[]
  currentPath?: string
  menuId?: string
}>(), {
  currentPath: '/',
  menuId: 'nav-menu',
})

const open = ref(false)
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const closeTimer = ref<ReturnType<typeof setTimeout> | null>(null)

function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href)
}

function matches(href: string): boolean {
  const path = props.currentPath.replace(/\/+$/, '') || '/'
  const clean = href.replace(/\/+$/, '') || '/'
  if (clean === '/') return path === '/'
  return path === clean || path.startsWith(clean + '/')
}

const active = computed(() =>
  props.groups.some((g) => g.links.some((l) => !isExternal(l.href) && matches(l.href))),
)

// The most specific matching link wins, so /use-cases/ci highlights the CI
// link rather than also highlighting the /use-cases overview.
const bestHref = computed(() => {
  let best = ''
  for (const group of props.groups) {
    for (const link of group.links) {
      if (isExternal(link.href)) continue
      const clean = link.href.replace(/\/+$/, '') || '/'
      if (matches(clean) && clean.length > best.length) best = clean
    }
  }
  return best
})

function isActiveLink(href: string): boolean {
  if (isExternal(href)) return false
  return (href.replace(/\/+$/, '') || '/') === bestHref.value
}

function openMenu() {
  if (closeTimer.value) {
    clearTimeout(closeTimer.value)
    closeTimer.value = null
  }
  open.value = true
}

function scheduleClose() {
  if (closeTimer.value) clearTimeout(closeTimer.value)
  closeTimer.value = setTimeout(() => {
    open.value = false
  }, 200)
}

function toggle() {
  open.value = !open.value
}

function onDocClick(e: MouseEvent) {
  if (root.value && !root.value.contains(e.target as Node)) {
    open.value = false
  }
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) {
    open.value = false
    trigger.value?.focus()
  }
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
  if (closeTimer.value) clearTimeout(closeTimer.value)
})
</script>

<template>
  <div
    ref="root"
    class="nd-root relative inline-flex items-center"
    @mouseenter="openMenu"
    @mouseleave="scheduleClose"
  >
    <button
      ref="trigger"
      type="button"
      class="nd-trigger inline-flex cursor-pointer items-center gap-1 border-none bg-transparent px-0 py-1.5 font-mono text-xs font-medium uppercase tracking-[0.14em] transition-colors duration-200"
      :class="open || active ? 'text-accent' : 'text-ink-soft hover:text-accent'"
      :aria-expanded="open"
      aria-haspopup="true"
      :aria-controls="menuId"
      @click="toggle"
    >
      {{ label }}
      <svg
        class="transition-transform duration-200"
        :class="{ 'rotate-180': open }"
        xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"
      >
        <path d="M3 4.5 L6 7.5 L9 4.5" stroke="currentColor" stroke-width="1.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>

    <!-- pt-2 bridges the gap so the cursor never leaves the hover area -->
    <div
      v-show="open"
      :id="menuId"
      class="nd-panel absolute left-0 top-full z-[200] pt-2"
      role="menu"
    >
      <div class="nd-sheet min-w-[300px] border border-rule bg-paper p-2 shadow-lg">
        <div v-for="group in groups" :key="group.heading" class="nd-group">
          <p class="nd-heading">{{ group.heading }}</p>
          <a
            v-for="link in group.links"
            :key="link.href"
            :href="link.href"
            class="nd-link"
            :class="{ 'nd-link--active': isActiveLink(link.href) }"
            role="menuitem"
            :rel="isExternal(link.href) ? 'noopener noreferrer' : undefined"
          >
            <span class="nd-link-label">{{ link.label }}</span>
            <span v-if="link.sub" class="nd-link-sub">{{ link.sub }}</span>
            <span v-if="isExternal(link.href)" class="nd-link-arrow" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nd-heading {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-mute);
  padding: 0.5rem 0.65rem 0.35rem;
  margin: 0;
}

.nd-group + .nd-group {
  margin-top: 0.35rem;
  padding-top: 0.35rem;
  border-top: 1px solid var(--color-rule);
}

.nd-link {
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-areas: 'label arrow' 'sub arrow';
  align-items: center;
  column-gap: 0.75rem;
  padding: 0.45rem 0.65rem;
  border-radius: 2px;
  text-decoration: none;
  transition: background-color 0.15s;
}

.nd-link:hover,
.nd-link--active {
  background: var(--color-paper-deep);
}

.nd-link-label {
  grid-area: label;
  font-family: var(--font-display);
  font-size: 0.95rem;
  color: var(--color-ink);
}

.nd-link--active .nd-link-label {
  color: var(--color-accent);
}

.nd-link-sub {
  grid-area: sub;
  font-family: var(--font-body);
  font-size: 0.72rem;
  line-height: 1.35;
  color: var(--color-mute);
}

.nd-link-arrow {
  grid-area: arrow;
  color: var(--color-mute);
  font-size: 0.85rem;
}

@media (max-width: 768px) {
  .nd-panel {
    position: static;
    padding-top: 0.25rem;
  }
  .nd-sheet {
    min-width: 0;
    border: none;
    box-shadow: none;
    padding: 0;
    background: transparent;
  }
}
</style>
