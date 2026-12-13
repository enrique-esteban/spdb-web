/** Types mirroring the Laravel API resources in spdb-api (app/Http/Resources). */

export interface Taxonomy {
  id: number
  slug: string
  name: string
  abbreviation?: string | null
  games_count?: number
}

export interface GameSummary {
  id: number
  slug: string
  name: string
  cover_image_id: string | null
  cover_url: string | null
  rating: number | null
  /** Number of IGDB critic + user ratings behind `rating`. */
  rating_count: number | null
  /** Average user score (1–10), or null until the game reaches `user_rating_min_votes`. */
  user_rating: number | null
  /** Number of user ratings, shown even while the average is still hidden. */
  user_rating_count: number
  first_release_date: string | null
  game_type: number | null
  platforms?: Taxonomy[]
  genres?: Taxonomy[]
}

export type GameRelationType =
  | 'parent'
  | 'dlc'
  | 'expansion'
  | 'standalone_expansion'
  | 'remake'
  | 'remaster'
  | 'port'
  | 'similar'

export interface UserRatingBucket {
  score: number
  count: number
}

export interface GameDetail extends GameSummary {
  summary: string | null
  /** Votes needed before the API publishes `user_rating`. */
  user_rating_min_votes: number
  /** Votes per score 1–10; null while `user_rating` is hidden. */
  user_rating_distribution: UserRatingBucket[] | null
  themes: Taxonomy[]
  game_modes: Taxonomy[]
  franchises: Taxonomy[]
  related: { type: GameRelationType, game: GameSummary }[]
}

export interface Review {
  id: number
  /** User score, 1–10. */
  score: number
  title: string | null
  body: string | null
  author?: { name: string }
  created_at: string | null
  updated_at: string | null
}

/** Payload of PUT /api/games/{slug}/review: title and body go together or not at all. */
export interface ReviewInput {
  score: number
  title: string | null
  body: string | null
}

/** The signed-in user (UserResource): only they see their own email. */
export interface User {
  id: number
  name: string
  email: string
  created_at: string | null
}

export interface LoginInput {
  email: string
  password: string
  remember: boolean
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  password_confirmation: string
}

/** Body of a Laravel 422 response. */
export interface ValidationErrorBody {
  message: string
  errors: Record<string, string[]>
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export interface Paginated<T> {
  data: T[]
  meta: PaginationMeta
}

export interface Resource<T> {
  data: T
}

/** URL segment of each classification in the API, and its route segment in the web. */
export type TaxonomyKind = 'platforms' | 'genres' | 'franchises' | 'themes' | 'game-modes'

export type GameSort = 'votes' | '-votes' | 'rating' | '-rating' | 'release' | '-release' | 'name' | '-name'

/** Query parameters accepted by GET /api/games. */
export interface GameQuery {
  q?: string
  platform?: string
  genre?: string
  franchise?: string
  theme?: string
  mode?: string
  year_from?: number
  year_to?: number
  type?: number
  min_votes?: number
  sort?: GameSort
  page?: number
  per_page?: number
}
