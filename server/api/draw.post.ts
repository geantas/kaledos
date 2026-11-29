import { defineEventHandler } from 'h3'
import { guard, requireUser } from '../utils/auth'
import { drawFor, overview } from '../utils/store'

export default defineEventHandler((event) =>
  guard(() => {
    const user = requireUser(event)
    drawFor(user.id)
    return overview(user.id)
  }),
)
