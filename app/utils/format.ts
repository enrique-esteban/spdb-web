/** Release year from an ISO date (YYYY-MM-DD), or an em dash when unknown. */
export function releaseYear(date: string | null | undefined): string {
  return date ? date.slice(0, 4) : '—'
}

/** Long Spanish date ("23 nov 2026"), or "Fecha por confirmar". */
export function releaseDate(date: string | null | undefined): string {
  if (!date) {
    return 'Fecha por confirmar'
  }

  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${date}T00:00:00Z`))
}

/** IGDB ratings are 0–100; we show them on a 0–10 scale like IMDb / Filmaffinity. */
export function ratingOutOfTen(rating: number | null | undefined): string {
  return rating == null ? '—' : (rating / 10).toFixed(1)
}

/** User scores are already 1–10; the average is shown with one decimal. */
export function userRatingLabel(rating: number | null | undefined): string {
  return rating == null ? '—' : rating.toFixed(1)
}

/** Colour token for a 0–100 rating: gold for top marks, neon for good ones, accent below. */
export function ratingTone(rating: number | null | undefined): string {
  if (rating == null) {
    return 'var(--ink-faint)'
  }
  if (rating >= 85) {
    return 'var(--gold)'
  }
  if (rating >= 70) {
    return 'var(--neon)'
  }

  return 'var(--accent)'
}

/** "1 voto" / "1.234 votos". */
export function votesLabel(count: number): string {
  return `${count.toLocaleString('es-ES')} ${count === 1 ? 'voto' : 'votos'}`
}
