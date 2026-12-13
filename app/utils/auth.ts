import type { ValidationErrorBody } from '~/types/api'

/** Cookie set by GET /api/sanctum/csrf-cookie; Laravel expects its value back in X-XSRF-TOKEN. */
export const XSRF_COOKIE = 'XSRF-TOKEN'

/** Reads the (URL-encoded) XSRF token from a `document.cookie` string. */
export function readXsrfToken(cookies: string): string | null {
  const entry = cookies.split('; ').find(cookie => cookie.startsWith(`${XSRF_COOKIE}=`))

  return entry ? decodeURIComponent(entry.slice(XSRF_COOKIE.length + 1)) : null
}

export interface FormErrors {
  /** General message to show above the form. */
  message: string | null
  /** First error of each field, keyed by field name. */
  fields: Record<string, string>
}

/** Turns an API error into messages for a form: field errors on 422, a general message otherwise. */
export function formErrors(error: unknown): FormErrors {
  const response = error as { statusCode?: number, data?: Partial<ValidationErrorBody> }

  if (response?.statusCode === 422 && response.data?.errors) {
    return {
      message: null,
      fields: Object.fromEntries(Object.entries(response.data.errors).map(([field, messages]) => [field, messages[0] ?? ''])),
    }
  }

  if (response?.statusCode === 429) {
    return { message: 'Demasiados intentos. Espera un minuto y vuelve a probar.', fields: {} }
  }

  return { message: 'No se ha podido conectar con el servidor. Inténtalo de nuevo.', fields: {} }
}

/** Only same-site paths are valid redirect targets after signing in (no open redirects). */
export function safeRedirect(target: unknown, fallback = '/'): string {
  return typeof target === 'string' && target.startsWith('/') && !target.startsWith('//') && !target.startsWith('/\\')
    ? target
    : fallback
}
