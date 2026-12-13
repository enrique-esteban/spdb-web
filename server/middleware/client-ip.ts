/**
 * Pins X-Forwarded-For to the address of whoever opened the connection, so a visitor can't spoof
 * it to dodge Laravel's rate limits. Requests made by SSR itself have no socket address and keep
 * the header copied from the page request that triggered them.
 *
 * Under `nuxt dev` there is no socket address either: the dev server fills X-Forwarded-For
 * itself but keeps one sent by the client, so the IP can only be trusted in production builds.
 */
export default defineEventHandler((event) => {
  const socketIp = getRequestIP(event)

  if (socketIp) {
    event.node.req.headers['x-forwarded-for'] = socketIp
  }
})
