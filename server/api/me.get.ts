import { defineEventHandler } from 'h3'
import { guard, requireUser } from '../utils/auth'
import { overview } from '../utils/store'

export default defineEventHandler((event) => guard(() => overview(requireUser(event).id)))
