<script setup lang="ts">
// Quick-install copy button for the homepage terminal plate. VitePress's
// homepage exposed a copy control next to the install command; the Astro port
// rendered the plate as inert text.
import { ref, onBeforeUnmount } from 'vue'
import { copyTextToClipboard } from '../lib/clipboard'

const COMMAND = 'gem install fontist fontisan'
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

function copyCommand() {
  copyTextToClipboard(COMMAND)
    .then(() => {
      copied.value = true
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => { copied.value = false }, 2000)
    })
    .catch(() => {})
}

onBeforeUnmount(() => { if (timer) clearTimeout(timer) })
</script>

<template>
  <button
    type="button"
    class="plate-copy"
    :class="{ 'is-copied': copied }"
    :aria-label="copied ? 'Quick install command copied' : 'Copy quick install command'"
    @click="copyCommand"
  >
    {{ copied ? 'Copied' : 'Copy' }}
  </button>
</template>
