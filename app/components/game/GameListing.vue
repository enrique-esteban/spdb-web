<script setup lang="ts">
import type { TaxonomyKind } from '~/types/api'
import { DEFAULT_SORT, RATING_SORT_MIN_VOTES, SORT_OPTIONS, filtersFromQuery } from '~/stores/searchFilters'

/** Shared listing page for a platform, genre, franchise, theme or game mode. */
const props = defineProps<{
  kind: TaxonomyKind
  slug: string
}>()

const route = useRoute()
const router = useRouter()
const meta = TAXONOMIES[props.kind]

const { data: taxonomy, error } = await useTaxonomy(props.kind, () => props.slug)

if (error.value) {
  throw createError({ statusCode: error.value.statusCode ?? 404, statusMessage: `${meta.singular} no encontrada`, fatal: true })
}

const listState = computed(() => filtersFromQuery(route.query))

const { data: games, status } = await useGames(() => ({
  [meta.filter]: props.slug,
  sort: listState.value.sort,
  min_votes: listState.value.sort.endsWith('rating') ? RATING_SORT_MIN_VOTES : undefined,
  page: listState.value.page,
  per_page: 24,
}))

function updateQuery(changes: { sort?: string, page?: number }): void {
  const sort = changes.sort ?? listState.value.sort
  const page = changes.page ?? 1

  router.push({
    query: {
      ...(sort !== DEFAULT_SORT ? { sort } : {}),
      ...(page > 1 ? { page: String(page) } : {}),
    },
  })
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

useSeoMeta({
  title: () => taxonomy.value ? `${meta.singular}: ${taxonomy.value.data.name}` : meta.singular,
  description: () => taxonomy.value ? `Todos los juegos de ${taxonomy.value.data.name}.` : undefined,
})
</script>

<template>
  <div class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
    <header class="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="mb-3 font-pixel text-[9px] uppercase text-neon">
          {{ meta.singular }}
        </p>
        <h1 class="text-3xl font-black uppercase sm:text-4xl">
          <span class="text-gradient">{{ taxonomy?.data.name }}</span>
        </h1>
        <p
          v-if="taxonomy?.data.games_count != null"
          class="mt-2 text-sm text-ink-muted"
        >
          {{ taxonomy.data.games_count.toLocaleString('es-ES') }} juegos en el catálogo
        </p>
      </div>
      <label class="flex items-center gap-3 text-sm text-ink-muted">
        Ordenar
        <select
          class="glass rounded-lg px-3 py-2 text-ink"
          :value="listState.sort"
          @change="updateQuery({ sort: ($event.target as HTMLSelectElement).value })"
        >
          <option
            v-for="option in SORT_OPTIONS"
            :key="option.value"
            :value="option.value"
            class="bg-surface"
          >
            {{ option.label }}
          </option>
        </select>
      </label>
    </header>

    <GameGrid
      :games="games?.data ?? []"
      :pending="status === 'pending'"
    />

    <UiArcadePagination
      v-if="games"
      :current-page="games.meta.current_page"
      :last-page="games.meta.last_page"
      @change="page => updateQuery({ page })"
    />
  </div>
</template>
