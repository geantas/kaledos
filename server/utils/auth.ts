import { createError, getCookie } from 'h3'
import type { H3Event } from 'h3'
import { userByToken } from './store'

export const COOKIE = 'gift_token'

export function currentUser(event: H3Event) {
  const token = getCookie(event, COOKIE)
  return token ? userByToken(token) : null
}

export function requireUser(event: H3Event) {
  const user = currentUser(event)
  if (!user) {
    throw createError({ statusCode: 401, message: 'Please log in', data: { code: 'login_required' } })
  }
  return user
}

export function requireAdmin(event: H3Event) {
  const user = requireUser(event)
  if (!user.is_admin) {
    throw createError({ statusCode: 403, message: 'Admins only', data: { code: 'admin_only' } })
  }
  return user
}

// Turns the plain `{ status, code, params }` errors thrown by store.ts into proper HTTP errors.
// The browser translates `data.code` into the user's language.
export async function guard<T>(fn: () => T | Promise<T>): Promise<T> {
  try {
    return await fn()
  } catch (e: any) {
    if (e?.__h3_error__) throw e
    if (e && typeof e.status === 'number') {
      throw createError({
        statusCode: e.status,
        message: e.message,
        data: { code: e.code, params: e.params },
      })
    }
    throw e
  }
}
