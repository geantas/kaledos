import { defineEventHandler } from 'h3'
import { guard, requireAdmin } from '../../utils/auth'
import { resetDraw } from '../../utils/store'

export default defineEventHandler((event) =>
  guard(() => {
    requireAdmin(event)
    resetDraw()
    return { ok: true }
  }),
)
