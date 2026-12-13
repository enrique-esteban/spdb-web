import { defineStore } from 'pinia'
import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import type { GameQuery, GameSort } from '~/types/api'

export interface SearchFilters {
  q: string
  platform: string
  genre: string
  franchise: string
  theme: string
  mode: string
  yearFrom: number | null
  yearTo: number | null
  type: number | null
  minVotes: number | null
  sort: GameSort
  page: number
}

export const DEFAULT_SORT: GameSort = '-votes'

export const SORT_OPTIONS: { value: GameSort, label: string }[] = [
  { value: '-votes', label: 'Más populares' },
  { value: '-rating', label: 'Mejor valorados' },
  { value: '-release', label: 'Más recientes' },
  { value: 'release', label: 'Más antiguos' },
  { value: 'name', label: 'Nombre (A-Z)' },
  { value: '-name', label: 'Nombre (Z-A)' },
]

/** Minimum-votes options for the search filter (IGDB critic + user ratings). */
export const MIN_VOTES_OPTIONS = [10, 50, 100, 500]

/** Applied when sorting by rating without an explicit minimum, so 3-vote games don't top the list. */
export const RATING_SORT_MIN_VOTES = 10

export function emptyFilters(): SearchFilters {
  return {
    q: '',
    platform: '',
    genre: '',
    franchise: '',
    theme: '',
    mode: '',
    yearFrom: null,
    yearTo: null,
    type: null,
    minVotes: null,
    sort: DEFAULT_SORT,
    page: 1,
  }
}

function firstValue(value: LocationQuery[string] | undefined): string {
  const raw = Array.isArray(value) ? value[0] : value

  return typeof raw === 'string' ? raw.trim() : ''
}

function toInteger(value: string): number | null {
  if (!/^\d+$/.test(value)) {
    return null
  }

  return Number.parseInt(value, 10)
}

/** Reads the filters from the URL query, ignoring invalid values. */
export function filtersFromQuery(query: LocationQuery): SearchFilters {
  const sort = firstValue(query.sort) as GameSort
  const page = toInteger(firstValue(query.page))

  return {
    q: firstValue(query.q),
    platform: firstValue(query.platform),
    genre: firstValue(query.genre),
    franchise: firstValue(query.franchise),
    theme: firstValue(query.theme),
    mode: firstValue(query.mode),
    yearFrom: toInteger(firstValue(query.desde)),
    yearTo: toInteger(firstValue(query.hasta)),
    type: toInteger(firstValue(query.tipo)),
    minVotes: toInteger(firstValue(query.votos)),
    sort: SORT_OPTIONS.some(option => option.value === sort) ? sort : DEFAULT_SORT,
    page: page && page > 0 ? page : 1,
  }
}

/** Serialises the filters to a short, shareable URL query (defaults are omitted). */
export function filtersToQuery(filters: SearchFilters): LocationQueryRaw {
  const query: LocationQueryRaw = {}

  const textFilters = ['q', 'platform', 'genre', 'franchise', 'theme', 'mode'] as const
  for (const key of textFilters) {
    if (filters[key]) {
      query[key] = filters[key]
    }
  }

  if (filters.yearFrom !== null) {
    query.desde = String(filters.yearFrom)
  }
  if (filters.yearTo !== null) {
    query.hasta = String(filters.yearTo)
  }
  if (filters.type !== null) {
    query.tipo = String(filters.type)
  }
  if (filters.minVotes !== null) {
    query.votos = String(filters.minVotes)
  }
  if (filters.sort !== DEFAULT_SORT) {
    query.sort = filters.sort
  }
  if (filters.page > 1) {
    query.page = String(filters.page)
  }

  return query
}

/** Maps the filters to the parameters of GET /api/games. */
export function filtersToApiQuery(filters: SearchFilters, perPage = 24): GameQuery {
  return {
    q: filters.q.length >= 2 ? filters.q : undefined,
    platform: filters.platform || undefined,
    genre: filters.genre || undefined,
    franchise: filters.franchise || undefined,
    theme: filters.theme || undefined,
    mode: filters.mode || undefined,
    year_from: filters.yearFrom ?? undefined,
    year_to: filters.yearTo ?? undefined,
    type: filters.type ?? undefined,
    min_votes: filters.minVotes ?? (filters.sort.endsWith('rating') ? RATING_SORT_MIN_VOTES : undefined),
    sort: filters.sort,
    page: filters.page,
    per_page: perPage,
  }
}

/**
 * Search page filters. The URL is the source of truth (shareable links, back/forward);
 * the store mirrors it and is what the filter controls bind to.
 */
export const useSearchFiltersStore = defineStore('searchFilters', {
  state: (): { filters: SearchFilters } => ({ filters: emptyFilters() }),

  getters: {
    routeQuery: (state): LocationQueryRaw => filtersToQuery(state.filters),
    apiQuery: (state): GameQuery => filtersToApiQuery(state.filters),
    activeFilterCount: (state): number => {
      const { platform, genre, franchise, theme, mode, yearFrom, yearTo, type, minVotes } = state.filters

      return [platform, genre, franchise, theme, mode].filter(Boolean).length
        + [yearFrom, yearTo, type, minVotes].filter(value => value !== null).length
    },
  },

  actions: {
    syncFromRoute(query: LocationQuery): void {
      this.filters = filtersFromQuery(query)
    },

    /** Changes one or more filters and goes back to the first page of results. */
    update(changes: Partial<Omit<SearchFilters, 'page'>>): void {
      this.filters = { ...this.filters, ...changes, page: 1 }
    },

    goToPage(page: number): void {
      this.filters.page = Math.max(1, page)
    },

    clearFilters(): void {
      this.filters = { ...emptyFilters(), q: this.filters.q, sort: this.filters.sort }
    },
  },
})
