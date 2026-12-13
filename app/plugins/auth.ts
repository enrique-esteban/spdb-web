/**
 * Loads the signed-in user while rendering on the server, forwarding the browser's cookies,
 * so the header and the review form show the right state on the first paint.
 */
export default defineNuxtPlugin(async () => {
  if (import.meta.server) {
    await useAuthStore().fetchUser(useRequestFetch())
  }
})
