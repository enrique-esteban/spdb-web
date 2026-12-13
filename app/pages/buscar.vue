<script setup lang="ts">
import { MIN_VOTES_OPTIONS, SORT_OPTIONS, filtersFromQuery, filtersToQuery, useSearchFiltersStore } from '~/stores/searchFilters'

const store = useSearchFiltersStore()
const route = useRoute()
const router = useRouter()

// The URL is the source of truth: read it on load and on back/forward…
store.syncFromRoute(route.query)
watch(() => route.query, query => store.syncFromRoute(query))

// …and write it back whenever the filters change from the UI.
watch(() => store.routeQuery, (query) => {
  const current = filtersToQuery(filtersFromQuery(route.query))
  if (JSON.stringify(query) !== JSON.stringify(current)) {
    router.replace({ query })
  }
}, { deep: true })

const [{ data: games, status }, { data: platforms }, { data: genres }] = await Promise.all([
  useGames(() => store.apiQuery, 'search'),
  useTaxonomies('platforms', { per_page: 60 }),
  useTaxonomies('genres', { per_page: 50 }),
])

const searchTerm = ref(store.filters.q)
let debounceTimer: ReturnType<typeof setTimeout> | undefined
watch(searchTerm, (value) => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => store.update({ q: value.trim() }), 350)
})
watch(() => store.filters.q, (value) => {
  if (value !== searchTerm.value.trim()) {
    searchTerm.value = value
  }
})

const showFilters = ref(false)

/** Filters that arrive from links (saga, tema, modo) and have no control in the sidebar. */
const linkedFilters = computed(() => ([
  { key: 'franchise', label: 'Saga', value: store.filters.franchise },
  { key: 'theme', label: 'Tema', value: store.filters.theme },
  { key: 'mode', label: 'Modo', value: store.filters.mode },
] as const).filter(filter => filter.value))

function numberOrNull(value: string): number | null {
  return value === '' ? null : Number.parseInt(value, 10)
}

function changePage(page: number): void {
  store.goToPage(page)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const currentYear = new Date().getFullYear()

useSeoMeta({
  title: () => store.filters.q ? `Resultados para «${store.filters.q}»` : 'Explorar juegos',
})
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <header class="mb-8">
      <p class="mb-3 font-pixel text-[9px] uppercase text-neon">
        Explorar
      </p>
      <h1 class="text-3xl font-black uppercase sm:text-4xl">
        <span class="text-gradient">{{ store.filters.q ? `«${store.filters.q}»` : 'Todo el catálogo' }}</span>
      </h1>
      <p
        v-if="games"
        class="mt-2 text-sm text-ink-muted"
        aria-live="polite"
      >
        {{ games.meta.total.toLocaleString('es-ES') }} juegos encontrados
      </p>
    </header>

    <div class="grid gap-8 lg:grid-cols-[17rem_1fr]">
      <aside>
        <button
          type="button"
          class="glass mb-4 flex w-full items-center justify-between rounded-xl px-4 py-3 font-display text-xs font-bold uppercase tracking-widest lg:hidden"
          :aria-expanded="showFilters"
          aria-controls="search-filters"
          @click="showFilters = !showFilters"
        >
          Filtros
          <span
            v-if="store.activeFilterCount"
            class="rounded-full bg-accent px-2 py-0.5 text-[10px]"
          >{{ store.activeFilterCount }}</span>
        </button>

        <UiGlassPanel
          id="search-filters"
          as="form"
          class="space-y-5 p-5 lg:sticky lg:top-24 lg:block"
          :class="showFilters ? 'block' : 'hidden'"
          @submit.prevent
        >
          <div>
            <label
              for="filter-q"
              class="filter-label"
            >Nombre</label>
            <input
              id="filter-q"
              v-model="searchTerm"
              type="search"
              placeholder="Mínimo 2 letras"
              class="filter-input"
            >
          </div>

          <div>
            <label
              for="filter-sort"
              class="filter-label"
            >Ordenar por</label>
            <select
              id="filter-sort"
              class="filter-input"
              :value="store.filters.sort"
              @change="store.update({ sort: ($event.target as HTMLSelectElement).value as typeof store.filters.sort })"
            >
              <option
                v-for="option in SORT_OPTIONS"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </option>
            </select>
          </div>

          <div>
            <label
              for="filter-platform"
              class="filter-label"
            >Plataforma</label>
            <select
              id="filter-platform"
              class="filter-input"
              :value="store.filters.platform"
              @change="store.update({ platform: ($event.target as HTMLSelectElement).value })"
            >
              <option value="">
                Todas
              </option>
              <option
                v-for="platform in platforms?.data ?? []"
                :key="platform.id"
                :value="platform.slug"
              >
                {{ platform.name }}
              </option>
            </select>
          </div>

          <div>
            <label
              for="filter-genre"
              class="filter-label"
            >Género</label>
            <select
              id="filter-genre"
              class="filter-input"
              :value="store.filters.genre"
              @change="store.update({ genre: ($event.target as HTMLSelectElement).value })"
            >
              <option value="">
                Todos
              </option>
              <option
                v-for="genre in genres?.data ?? []"
                :key="genre.id"
                :value="genre.slug"
              >
                {{ genre.name }}
              </option>
            </select>
          </div>

          <div>
            <label
              for="filter-type"
              class="filter-label"
            >Tipo</label>
            <select
              id="filter-type"
              class="filter-input"
              :value="store.filters.type ?? ''"
              @change="store.update({ type: numberOrNull(($event.target as HTMLSelectElement).value) })"
            >
              <option value="">
                Cualquiera
              </option>
              <option
                v-for="type in GAME_TYPES"
                :key="type.value"
                :value="type.value"
              >
                {{ type.label }}
              </option>
            </select>
          </div>

          <div>
            <label
              for="filter-votes"
              class="filter-label"
            >Mínimo de votos</label>
            <select
              id="filter-votes"
              class="filter-input"
              :value="store.filters.minVotes ?? ''"
              @change="store.update({ minVotes: numberOrNull(($event.target as HTMLSelectElement).value) })"
            >
              <option value="">
                {{ store.filters.sort.endsWith('rating') ? 'Automático (10+)' : 'Cualquiera' }}
              </option>
              <option
                v-for="votes in MIN_VOTES_OPTIONS"
                :key="votes"
                :value="votes"
              >
                {{ votes }}+ votos
              </option>
            </select>
          </div>

          <fieldset>
            <legend class="filter-label">
              Año de lanzamiento
            </legend>
            <div class="flex items-center gap-2">
              <input
                type="number"
                inputmode="numeric"
                min="1950"
                :max="currentYear + 5"
                placeholder="Desde"
                aria-label="Desde el año"
                class="filter-input"
                :value="store.filters.yearFrom ?? ''"
                @change="store.update({ yearFrom: numberOrNull(($event.target as HTMLInputElement).value) })"
              >
              <span class="text-ink-faint">–</span>
              <input
                type="number"
                inputmode="numeric"
                min="1950"
                :max="currentYear + 5"
                placeholder="Hasta"
                aria-label="Hasta el año"
                class="filter-input"
                :value="store.filters.yearTo ?? ''"
                @change="store.update({ yearTo: numberOrNull(($event.target as HTMLInputElement).value) })"
              >
            </div>
          </fieldset>

          <div
            v-if="linkedFilters.length"
            class="flex flex-wrap gap-2"
          >
            <button
              v-for="filter in linkedFilters"
              :key="filter.key"
              type="button"
              class="rounded-full border border-neon/40 bg-neon/10 px-3 py-1 text-xs text-neon"
              :aria-label="`Quitar filtro ${filter.label}`"
              @click="store.update({ [filter.key]: '' })"
            >
              {{ filter.label }}: {{ filter.value }} ✕
            </button>
          </div>

          <button
            v-if="store.activeFilterCount"
            type="button"
            class="w-full rounded-lg border border-line py-2 font-display text-[11px] font-bold uppercase tracking-widest text-ink-muted transition hover:border-neon/50 hover:text-neon"
            @click="store.clearFilters()"
          >
            Limpiar filtros
          </button>
        </UiGlassPanel>
      </aside>

      <section aria-label="Resultados">
        <GameGrid
          v-if="status === 'pending' || games?.data.length"
          :games="games?.data ?? []"
          :pending="status === 'pending'"
        />
        <div
          v-else
          class="panel grid place-items-center rounded-2xl px-6 py-20 text-center"
        >
          <p class="neon-text font-pixel text-sm">
            NO MATCH
          </p>
          <p class="mt-4 text-ink-muted">
            No hay juegos con esos filtros. Prueba a quitar alguno.
          </p>
        </div>

        <UiArcadePagination
          v-if="games"
          :current-page="games.meta.current_page"
          :last-page="games.meta.last_page"
          @change="changePage"
        />
      </section>
    </div>
  </div>
</template>

<style scoped>
@reference '~/assets/css/main.css';

.filter-label {
  @apply mb-2 block font-display text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted;
}

.filter-input {
  @apply w-full rounded-lg border border-line bg-black/30 px-3 py-2 text-sm text-ink transition placeholder:text-ink-faint focus:border-neon/60 focus:outline-none;
}

.filter-input option {
  background: var(--surface);
}
</style>
