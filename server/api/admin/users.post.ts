import { defineEventHandler, readBody } from 'h3'
import { guard, requireAdmin } from '../../utils/auth'
import { addUsers } from '../../utils/store'

// Body: { names: "Anna\nBen\nCarla" }  (new lines or commas both work)
export default defineEventHandler((event) =>
  guard(async () => {
    requireAdmin(event)
    const body = ((await readBody(event)) || {}) as { names?: string }
    return addUsers(String(body.names ?? '').split(/[\n,;]+/))
  }),
)
