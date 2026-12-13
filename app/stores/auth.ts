import { defineStore } from 'pinia'
import type { LoginInput, RegisterInput, Resource, User } from '~/types/api'

/**
 * Signed-in user. Laravel keeps the session in an HttpOnly cookie (Sanctum SPA mode), so the
 * store only mirrors who is logged in; the server fills it on the first render (plugins/auth.ts).
 */
export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isLoggedIn = computed(() => user.value !== null)

  /** Asks the API who owns the current session; any failure (401, API down) means "guest". */
  async function fetchUser(fetcher: typeof $fetch = $fetch): Promise<void> {
    try {
      user.value = (await fetcher<Resource<User>>('/api/user')).data
    }
    catch {
      user.value = null
    }
  }

  /** Cached data that belongs to whoever was signed in before. */
  function forgetPreviousUser(): void {
    clearNuxtData(key => key.startsWith('my-review:'))
  }

  async function login(credentials: LoginInput): Promise<void> {
    forgetPreviousUser()
    user.value = (await apiRequest<Resource<User>>('/api/login', { method: 'POST', body: credentials })).data
  }

  async function register(input: RegisterInput): Promise<void> {
    forgetPreviousUser()
    user.value = (await apiRequest<Resource<User>>('/api/register', { method: 'POST', body: input })).data
  }

  async function logout(): Promise<void> {
    try {
      await apiRequest('/api/logout', { method: 'POST' })
    }
    finally {
      user.value = null
      forgetPreviousUser()
    }
  }

  return { user, isLoggedIn, fetchUser, login, register, logout }
})
