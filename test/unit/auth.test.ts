import { registerEndpoint } from '@nuxt/test-utils/runtime'
import { getHeader, readBody } from 'h3'
import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { useAuthStore } from '~/stores/auth'

const PLAYER = { id: 7, name: 'Samus', email: 'samus@example.com', created_at: null }

describe('auth store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    document.cookie = 'XSRF-TOKEN=token%3D; path=/'
  })

  it('logs in sending the credentials and the decoded CSRF token', async () => {
    let received: { token?: string, body?: unknown } = {}
    registerEndpoint('/api/login', {
      method: 'POST',
      handler: async event => {
        received = { token: getHeader(event, 'x-xsrf-token'), body: await readBody(event) }

        return { data: PLAYER }
      },
    })
    const auth = useAuthStore()

    await auth.login({ email: PLAYER.email, password: 'secret-password', remember: true })

    expect(received).toEqual({ token: 'token=', body: { email: PLAYER.email, password: 'secret-password', remember: true } })
    expect(auth.user).toEqual(PLAYER)
    expect(auth.isLoggedIn).toBe(true)
  })

  it('stays a guest when the login is rejected', async () => {
    registerEndpoint('/api/login', {
      method: 'POST',
      handler: () => {
        throw createError({ statusCode: 422, data: { message: 'x', errors: { email: ['No'] } } })
      },
    })
    const auth = useAuthStore()

    await expect(auth.login({ email: PLAYER.email, password: 'wrong', remember: false })).rejects.toMatchObject({ statusCode: 422 })
    expect(auth.isLoggedIn).toBe(false)
  })

  it('treats a failed /api/user as a guest', async () => {
    registerEndpoint('/api/user', () => {
      throw createError({ statusCode: 401 })
    })
    const auth = useAuthStore()
    auth.user = PLAYER

    await auth.fetchUser()

    expect(auth.user).toBeNull()
  })

  it('forgets the user on logout even if the API call fails', async () => {
    registerEndpoint('/api/logout', {
      method: 'POST',
      handler: () => {
        throw createError({ statusCode: 500 })
      },
    })
    const auth = useAuthStore()
    auth.user = PLAYER

    await expect(auth.logout()).rejects.toBeTruthy()
    expect(auth.user).toBeNull()
  })
})
