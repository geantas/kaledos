import { defineEventHandler, deleteCookie } from 'h3'
import { COOKIE } from '../utils/auth'

export default defineEventHandler((event) => {
  deleteCookie(event, COOKIE, { path: '/' })
  return { ok: true }
})
