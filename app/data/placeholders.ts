/**
 * Placeholder content for the home page. There is no news / trailers source in the API yet;
 * replace these with real endpoints when they exist.
 */

export interface NewsItem {
  id: number
  tag: string
  title: string
  excerpt: string
  date: string
  imageId: string
}

export interface TrailerItem {
  id: number
  game: string
  title: string
  duration: string
  imageId: string
}

export const PLACEHOLDER_NEWS: NewsItem[] = [
  { id: 1, tag: 'Lanzamiento', title: 'Los RPG por turnos viven su mejor momento', excerpt: 'Repasamos por qué el género ha vuelto a lo más alto de las listas.', date: '2026-11-20', imageId: 'co670h' },
  { id: 2, tag: 'Indie', title: 'Roguelikes de bolsillo para partidas cortas', excerpt: 'Diez juegos que caben en un descanso de quince minutos.', date: '2026-11-18', imageId: 'co9f4g' },
  { id: 3, tag: 'Retro', title: 'La edad de oro del arcade, contada por sus salones', excerpt: 'Un viaje a los recreativos de los 80 y 90.', date: '2026-11-15', imageId: 'co1mw3' },
  { id: 4, tag: 'Análisis', title: 'Exploración sin mapa: el legado de Outer Wilds', excerpt: 'Cómo un sistema solar en bucle cambió el diseño de misterios.', date: '2026-11-12', imageId: 'co65ac' },
]

export const PLACEHOLDER_TRAILERS: TrailerItem[] = [
  { id: 1, game: 'Final Fantasy VII Rebirth', title: 'Tráiler de lanzamiento', duration: '2:41', imageId: 'cob9k6' },
  { id: 2, game: 'Street Fighter 6', title: 'Nuevos luchadores', duration: '1:58', imageId: 'co9wxo' },
  { id: 3, game: 'Hades', title: 'Tráiler gameplay', duration: '3:05', imageId: 'cob9kr' },
  { id: 4, game: 'Doom Eternal', title: 'Tráiler oficial', duration: '2:12', imageId: 'co3p5n' },
]
