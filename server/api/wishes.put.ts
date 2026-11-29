import { createError, defineEventHandler, readBody } from 'h3'
import { guard, requireUser } from '../utils/auth'
import { overview, setWishes } from '../utils/store'

export default defineEventHandler((event) =>
  guard(async () => {
    const user = requireUser(event)
    if (user.is_admin) {
      throw createError({ statusCode: 403, message: 'The admin has no wishes', data: { code: 'admin_no_wishes' } })
    }
    const body = ((await readBody(event)) || {}) as { wishes?: string }
    setWishes(user.id, String(body.wishes ?? ''))
    return overview(user.id)
  }),
)
