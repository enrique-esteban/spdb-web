import type { GameDetail, GameQuery, GameSummary, Paginated, Resource, Review, ReviewInput, Taxonomy, TaxonomyKind } from '~/types/api'

/** Drops undefined / empty values so they don't end up as `?q=` in the URL. */
function cleanQuery<T extends object>(query: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(query).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  ) as Partial<T>
}

/** Paginated games list. `query` can be a ref/getter so the request re-runs when it changes. */
export function useGames(query: MaybeRefOrGetter<GameQuery>, key?: string) {
  return useFetch<Paginated<GameSummary>>('/api/games', {
    key,
    query: computed(() => cleanQuery(toValue(query))),
  })
}

export function useGame(slug: MaybeRefOrGetter<string>) {
  return useFetch<Resource<GameDetail>>(() => `/api/games/${encodeURIComponent(toValue(slug))}`, {
    key: () => `game:${toValue(slug)}`,
  })
}

/** Written user reviews of a game, newest first. */
export function useGameReviews(slug: MaybeRefOrGetter<string>, page: MaybeRefOrGetter<number> = 1) {
  return useFetch<Paginated<Review>>(() => `/api/games/${encodeURIComponent(toValue(slug))}/reviews`, {
    key: () => `game-reviews:${toValue(slug)}:${toValue(page)}`,
    query: computed(() => ({ page: toValue(page) })),
  })
}

export function useTaxonomies(kind: TaxonomyKind, query: MaybeRefOrGetter<{ q?: string, per_page?: number }> = {}) {
  return useFetch<Paginated<Taxonomy>>(`/api/${kind}`, {
    key: () => `taxonomies:${kind}:${JSON.stringify(toValue(query))}`,
    query: computed(() => cleanQuery(toValue(query))),
  })
}

export function useTaxonomy(kind: TaxonomyKind, slug: MaybeRefOrGetter<string>) {
  return useFetch<Resource<Taxonomy>>(() => `/api/${kind}/${encodeURIComponent(toValue(slug))}`, {
    key: () => `taxonomy:${kind}:${toValue(slug)}`,
  })
}

/** Imperative search for autocomplete (no SSR, no caching). */
export function searchGames(term: string, limit = 6): Promise<Paginated<GameSummary>> {
  return $fetch<Paginated<GameSummary>>('/api/games', { query: { q: term, per_page: limit, sort: '-rating' } })
}

/**
 * Request that changes data (POST / PUT / DELETE), from the browser only. Laravel checks the
 * session cookie plus the CSRF token, which is fetched first if missing and again once if it expired (419).
 */
export async function apiRequest<T>(url: string, options: { method: 'POST' | 'PUT' | 'DELETE', body?: object }, isRetry = false): Promise<T> {
  if (!readXsrfToken(document.cookie)) {
    await $fetch('/api/sanctum/csrf-cookie')
  }

  try {
    return await $fetch<T>(url, {
      ...options,
      headers: { 'X-XSRF-TOKEN': readXsrfToken(document.cookie) ?? '' },
    })
  }
  catch (error) {
    if (!isRetry && (error as { statusCode?: number }).statusCode === 419) {
      await $fetch('/api/sanctum/csrf-cookie')

      return apiRequest<T>(url, options, true)
    }
    throw error
  }
}

function reviewUrl(slug: string): string {
  return `/api/games/${encodeURIComponent(slug)}/review`
}

/** The signed-in user's own review of a game, or null if they haven't rated it yet. */
export function useMyReview(slug: MaybeRefOrGetter<string>) {
  const fetchFromRequest = useRequestFetch()

  return useAsyncData(() => `my-review:${toValue(slug)}`, async () => {
    try {
      return (await fetchFromRequest<Resource<Review>>(reviewUrl(toValue(slug)))).data
    }
    catch (error) {
      if ((error as { statusCode?: number }).statusCode === 404) {
        return null
      }
      throw error
    }
  })
}

export async function saveReview(slug: string, review: ReviewInput): Promise<Review> {
  return (await apiRequest<Resource<Review>>(reviewUrl(slug), { method: 'PUT', body: review })).data
}

export async function deleteReview(slug: string): Promise<void> {
  await apiRequest(reviewUrl(slug), { method: 'DELETE' })
}
