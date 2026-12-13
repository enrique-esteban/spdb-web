/**
 * Forwards every /api/* request to the Laravel API so the browser never needs CORS
 * and SSR can reach the API through the Docker network.
 *
 * Laravel (Sanctum) only opens a session for requests whose Referer/Origin is the frontend,
 * so server-side requests without one get the frontend's own origin. The visitor's IP goes in
 * X-Forwarded-For (set by server/middleware/client-ip.ts) for Laravel's rate limits.
 */
export default defineEventHandler((event) => {
  const { apiBase } = useRuntimeConfig(event)
  const target = new URL(event.path, apiBase)

  // `/api/../x` (sent raw, e.g. curl --path-as-is) would resolve outside the API: refuse it.
  if (!target.pathname.startsWith('/api/')) {
    throw createError({ statusCode: 404 })
  }
  const headers: Record<string, string> = { accept: 'application/json' }

  if (!getRequestHeader(event, 'referer') && !getRequestHeader(event, 'origin')) {
    headers.referer = `${getRequestURL(event).origin}/`
  }

  const clientIp = getRequestHeader(event, 'x-forwarded-for')
  if (clientIp) {
    headers['x-forwarded-for'] = clientIp
  }

  return proxyRequest(event, target.toString(), { headers })
})
