import { describe, expect, it } from 'vitest'
import { formErrors, readXsrfToken, safeRedirect } from '~/utils/auth'

describe('readXsrfToken', () => {
  it('decodes the XSRF-TOKEN cookie among others', () => {
    expect(readXsrfToken('sp-theme=x; XSRF-TOKEN=eyJpdiI6%3D%3D; other=1')).toBe('eyJpdiI6==')
  })

  it('returns null when the cookie is missing', () => {
    expect(readXsrfToken('sp-theme=x; NOT-XSRF-TOKEN=1')).toBeNull()
  })
})

describe('formErrors', () => {
  it('keeps the first message of each field on a validation error', () => {
    const error = { statusCode: 422, data: { message: 'x', errors: { email: ['Ya existe.', 'Otro'], name: ['Corto.'] } } }

    expect(formErrors(error)).toEqual({ message: null, fields: { email: 'Ya existe.', name: 'Corto.' } })
  })

  it('explains rate limiting', () => {
    expect(formErrors({ statusCode: 429 }).message).toContain('Demasiados intentos')
  })

  it('falls back to a connection message for anything else', () => {
    expect(formErrors(new Error('boom'))).toEqual({ message: expect.stringContaining('servidor'), fields: {} })
  })
})

describe('safeRedirect', () => {
  it('accepts same-site paths', () => {
    expect(safeRedirect('/juego/zelda#valoraciones')).toBe('/juego/zelda#valoraciones')
  })

  it.each(['https://evil.test', '//evil.test', '/\\evil.test', undefined, ['/a']])('rejects %s', (target) => {
    expect(safeRedirect(target)).toBe('/')
  })
})
