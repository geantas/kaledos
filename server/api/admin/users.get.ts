import { defineEventHandler } from 'h3'
import { guard, requireAdmin } from '../../utils/auth'
import { listUsersAdmin } from '../../utils/store'

export default defineEventHandler((event) =>
  guard(() => {
    requireAdmin(event)
    return listUsersAdmin()
  }),
)
