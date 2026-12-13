/** Login and sign-up pages: an already signed-in player goes straight to where they were heading. */
export default defineNuxtRouteMiddleware((to) => {
  if (useAuthStore().isLoggedIn) {
    return navigateTo(safeRedirect(to.query.redirect))
  }
})
