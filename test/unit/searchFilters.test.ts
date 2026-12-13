import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  emptyFilters,
  filtersFromQuery,
  filtersToApiQuery,
  filtersToQuery,
  useSearchFiltersStore,
} from '~/stores/searchFilters'

describe('search filters URL mapping', () => {
  it('reads every filter from the URL query', () => {
    const filters = filtersFromQuery({
      q: ' zelda ',
      platform: 'switch',
      genre: 'adventure',
      franchise: 'zelda',
      desde: '1998',
      hasta: '2017',
      tipo: '0',
      votos: '100',
      sort: 'name',
      page: '3',
    })

    expect(filters).toEqual({
      ...emptyFilters(),
      q: 'zelda',
      platform: 'switch',
      genre: 'adventure',
      franchise: 'zelda',
      yearFrom: 1998,
      yearTo: 2017,
      type: 0,
      minVotes: 100,
      sort: 'name',
      page: 3,
    })
  })

  it('falls back to defaults for invalid values', () => {
    const filters = filtersFromQuery({ sort: 'popularity', page: '-2', desde: 'abc', tipo: '1.5' })

    expect(filters).toEqual(emptyFilters())
  })

  it('omits defaults when writing the URL query and keeps game type 0', () => {
    expect(filtersToQuery(emptyFilters())).toEqual({})
    expect(filtersToQuery({ ...emptyFilters(), type: 0, page: 2 })).toEqual({ tipo: '0', page: '2' })
  })

  it('round-trips through the URL without losing information', () => {
    const filters = { ...emptyFilters(), q: 'mario', genre: 'platform', yearTo: 1995, sort: '-release' as const, page: 4 }

    expect(filtersFromQuery(filtersToQuery(filters) as Record<string, string>)).toEqual(filters)
  })

  it('requires a minimum of votes when sorting by rating unless one is chosen', () => {
    expect(filtersToApiQuery({ ...emptyFilters(), sort: '-rating' }).min_votes).toBe(10)
    expect(filtersToApiQuery({ ...emptyFilters(), sort: '-rating', minVotes: 500 }).min_votes).toBe(500)
    expect(filtersToApiQuery({ ...emptyFilters(), sort: '-votes' }).min_votes).toBeUndefined()
  })

  it('does not send one-letter searches to the API', () => {
    expect(filtersToApiQuery({ ...emptyFilters(), q: 'm' }).q).toBeUndefined()
    expect(filtersToApiQuery({ ...emptyFilters(), q: 'ma' }).q).toBe('ma')
  })
})

describe('search filters store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('goes back to the first page when a filter changes', () => {
    const store = useSearchFiltersStore()
    store.goToPage(5)

    store.update({ genre: 'shooter' })

    expect(store.filters.page).toBe(1)
    expect(store.filters.genre).toBe('shooter')
  })

  it('counts active filters, including game type 0', () => {
    const store = useSearchFiltersStore()
    store.update({ platform: 'win', type: 0, q: 'ignored in the count' })

    expect(store.activeFilterCount).toBe(2)
  })

  it('clears the filters but keeps the search term and sort', () => {
    const store = useSearchFiltersStore()
    store.update({ q: 'doom', sort: 'name', platform: 'win', yearFrom: 1993 })

    store.clearFilters()

    expect(store.filters).toEqual({ ...emptyFilters(), q: 'doom', sort: 'name' })
  })
})
