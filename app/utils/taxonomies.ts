import type { TaxonomyKind } from '~/types/api'

interface TaxonomyMeta {
  /** Web route prefix, e.g. /plataforma/switch. */
  route: string
  /** Query parameter used by GET /api/games to filter by this classification. */
  filter: 'platform' | 'genre' | 'franchise' | 'theme' | 'mode'
  singular: string
  plural: string
}

export const TAXONOMIES: Record<TaxonomyKind, TaxonomyMeta> = {
  'platforms': { route: 'plataforma', filter: 'platform', singular: 'Plataforma', plural: 'Plataformas' },
  'genres': { route: 'genero', filter: 'genre', singular: 'Género', plural: 'Géneros' },
  'franchises': { route: 'saga', filter: 'franchise', singular: 'Saga', plural: 'Sagas' },
  'themes': { route: 'tema', filter: 'theme', singular: 'Tema', plural: 'Temas' },
  'game-modes': { route: 'modo', filter: 'mode', singular: 'Modo de juego', plural: 'Modos de juego' },
}

export function taxonomyPath(kind: TaxonomyKind, slug: string): string {
  return `/${TAXONOMIES[kind].route}/${slug}`
}

/** IGDB game_type values shown as filter options (main games and the most common variants). */
export const GAME_TYPES: { value: number, label: string }[] = [
  { value: 0, label: 'Juego principal' },
  { value: 8, label: 'Remake' },
  { value: 9, label: 'Remaster' },
  { value: 2, label: 'Expansión' },
  { value: 4, label: 'Expansión independiente' },
  { value: 1, label: 'DLC' },
  { value: 3, label: 'Pack / Bundle' },
]

export const RELATION_LABELS: Record<string, string> = {
  parent: 'Original',
  dlc: 'DLC',
  expansion: 'Expansión',
  standalone_expansion: 'Expansión independiente',
  remake: 'Remake',
  remaster: 'Remaster',
  port: 'Port',
  similar: 'Similar',
}
