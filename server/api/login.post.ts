import { createError, defineEventHandler, readBody, setCookie } from 'h3'
import { COOKIE } from '../utils/auth'
import { login } from '../utils/store'

export default defineEventHandler(async (event) => {
  const body = ((await readBody(event)) || {}) as { name?: string; password?: string }
  const user = login(body.name ?? '', body.password ?? '')
  if (!user || !user.token) {
    throw createError({ statusCode: 401, message: 'Wrong name or password', data: { code: 'wrong_login' } })
  }
  setCookie(event, COOKIE, user.token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 120,
  })
  return { ok: true, isAdmin: !!user.is_admin }
})
