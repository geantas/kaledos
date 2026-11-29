import { createError, defineEventHandler, getRouterParam } from 'h3'
import { guard, requireAdmin } from '../../../utils/auth'
import { deleteUser } from '../../../utils/store'

export default defineEventHandler((event) =>
  guard(() => {
    requireAdmin(event)
    const id = Number(getRouterParam(event, 'id'))
    if (!Number.isInteger(id)) throw createError({ statusCode: 400, message: 'Bad id', data: { code: 'bad_id' } })
    deleteUser(id)
    return { ok: true }
  }),
)
