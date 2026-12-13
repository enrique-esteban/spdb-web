/** Image sizes served by the IGDB CDN. */
export type IgdbImageSize =
  | 'cover_small'
  | 'cover_big'
  | 'screenshot_med'
  | 'screenshot_big'
  | 'screenshot_huge'
  | '720p'
  | '1080p'

/** Builds an IGDB CDN URL for an image id, or null when the game has no image. */
export function igdbImage(imageId: string | null | undefined, size: IgdbImageSize = 'cover_big'): string | null {
  if (!imageId) {
    return null
  }

  return `https://images.igdb.com/igdb/image/upload/t_${size}/${imageId}.jpg`
}
