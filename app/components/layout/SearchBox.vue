<script setup lang="ts">
import type { GameSummary } from '~/types/api'

/** Global search with debounced suggestions; Enter goes to the full search page. */
const term = ref('')
const suggestions = ref<GameSummary[]>([])
const isOpen = ref(false)
const activeIndex = ref(-1)
let debounceTimer: ReturnType<typeof setTimeout> | undefined
let latestRequest = 0

watch(term, (value) => {
  clearTimeout(debounceTimer)
  activeIndex.value = -1

  if (value.trim().length < 2) {
    suggestions.value = []

    return
  }

  debounceTimer = setTimeout(async () => {
    const requestId = ++latestRequest
    try {
      const response = await searchGames(value.trim())
      if (requestId === latestRequest) {
        suggestions.value = response.data
        isOpen.value = true
      }
    }
    catch {
      suggestions.value = []
    }
  }, 250)
})

function close(): void {
  isOpen.value = false
  activeIndex.value = -1
}

async function submit(): Promise<void> {
  const selected = suggestions.value[activeIndex.value]
  close()

  if (selected) {
    await navigateTo(`/juego/${selected.slug}`)
  }
  else if (term.value.trim()) {
    await navigateTo({ path: '/buscar', query: { q: term.value.trim() } })
  }
  term.value = ''
}

function moveSelection(step: 1 | -1): void {
  if (!suggestions.value.length) {
    return
  }
  isOpen.value = true
  activeIndex.value = (activeIndex.value + step + suggestions.value.length) % suggestions.value.length
}
</script>

<template>
  <form
    class="relative w-full"
    role="search"
    @submit.prevent="submit"
  >
    <label
      for="global-search"
      class="sr-only"
    >Buscar juegos</label>
    <div class="flex items-center gap-2 rounded-full border border-line bg-black/30 px-4 py-2 transition focus-within:border-neon/60 focus-within:shadow-[0_0_14px_color-mix(in_oklab,var(--neon)_35%,transparent)]">
      <svg
        class="size-4 shrink-0 text-ink-faint"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      ><circle
        cx="11"
        cy="11"
        r="7"
      /><path d="m20 20-3.5-3.5" /></svg>
      <input
        id="global-search"
        v-model="term"
        type="search"
        autocomplete="off"
        placeholder="Busca un juego…"
        class="w-full appearance-none bg-transparent text-sm text-ink placeholder:text-ink-faint focus:shadow-none focus:outline-none"
        role="combobox"
        aria-controls="search-suggestions"
        :aria-expanded="isOpen && suggestions.length > 0"
        :aria-activedescendant="activeIndex >= 0 ? `suggestion-${activeIndex}` : undefined"
        @focus="isOpen = suggestions.length > 0"
        @blur="close"
        @keydown.down.prevent="moveSelection(1)"
        @keydown.up.prevent="moveSelection(-1)"
        @keydown.esc="close"
      >
    </div>

    <ul
      v-show="isOpen && suggestions.length"
      id="search-suggestions"
      role="listbox"
      class="panel absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl p-1.5 shadow-2xl shadow-black/60"
    >
      <li
        v-for="(game, index) in suggestions"
        :id="`suggestion-${index}`"
        :key="game.id"
        role="option"
        :aria-selected="index === activeIndex"
      >
        <NuxtLink
          :to="`/juego/${game.slug}`"
          class="flex items-center gap-3 rounded-xl px-2 py-1.5 transition"
          :class="index === activeIndex ? 'bg-accent/25' : 'hover:bg-white/5'"
          @mousedown.prevent
          @click="close(); term = ''"
        >
          <img
            v-if="game.cover_image_id"
            :src="igdbImage(game.cover_image_id, 'cover_small') ?? undefined"
            alt=""
            class="h-12 w-9 shrink-0 rounded object-cover"
          >
          <span
            v-else
            class="h-12 w-9 shrink-0 rounded bg-surface-2"
          />
          <span class="min-w-0">
            <span class="block truncate text-sm font-semibold">{{ game.name }}</span>
            <span class="text-xs text-ink-faint">{{ releaseYear(game.first_release_date) }}</span>
          </span>
          <span class="ml-auto font-pixel text-[9px] text-neon">{{ ratingOutOfTen(game.rating) }}</span>
        </NuxtLink>
      </li>
      <li>
        <button
          type="submit"
          class="w-full rounded-xl px-3 py-2 text-left text-xs font-semibold uppercase tracking-widest text-ink-muted hover:bg-white/5 hover:text-neon"
          @mousedown.prevent
        >
          Ver todos los resultados →
        </button>
      </li>
    </ul>
  </form>
</template>
