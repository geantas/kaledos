// Everything the app knows lives in one SQLite file (data/app.db).
// This file has no Nuxt/Nitro imports on purpose, so it can be tested with plain Node.
import { randomBytes, randomInt } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import type { DatabaseSync } from 'node:sqlite'

export type DbUser = {
  id: number
  name: string
  password: string
  token: string | null
  is_admin: number
  wishes: string
  assigned_id: number | null
  revealed: number
}

export type Overview = {
  name: string
  isAdmin: boolean
  wishes: string
  people: { name: string; done: boolean }[]
  allDone: boolean
  drawStarted: boolean
  revealed: boolean
  target: { name: string; wishes: string } | null
}

// `code` (+ optional params) lets the browser show the message in the user's language.
function fail(status: number, code: string, message: string, params: Record<string, string> = {}): never {
  throw Object.assign(new Error(message), { status, code, params })
}

// ---------------------------------------------------------------- database

let db: DatabaseSync | null = null

export function getDb(): DatabaseSync {
  if (db) return db
  // getBuiltinModule keeps bundlers from trying to resolve node:sqlite
  const { DatabaseSync: Sqlite } = process.getBuiltinModule('node:sqlite') as typeof import('node:sqlite')
  const file = process.env.DB_PATH || resolve(process.cwd(), 'data', 'app.db')
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  db = new Sqlite(file)
  db.exec(`
    create table if not exists users (
      id          integer primary key autoincrement,
      name        text not null unique collate nocase,
      password    text not null,
      token       text,
      is_admin    integer not null default 0,
      wishes      text not null default '',
      assigned_id integer,
      revealed    integer not null default 0
    )
  `)
  ensureAdmin(db)
  return db
}

export function closeDb() {
  db?.close()
  db = null
}

function ensureAdmin(d: DatabaseSync) {
  const fromEnv = process.env.ADMIN_PASSWORD
  const row = d.prepare('select id from users where is_admin = 1').get()
  if (!row) {
    const pw = fromEnv || randomPassword()
    d.prepare('insert into users (name, password, is_admin) values (?, ?, 1)').run('admin', pw)
    if (!fromEnv) console.log(`[gifts] Admin account created. Log in as: admin / ${pw}`)
  } else if (fromEnv) {
    d.prepare('update users set password = ? where is_admin = 1').run(fromEnv)
  }
}

const WORDS = [
  'snow', 'star', 'candle', 'angel', 'cookie', 'sleigh', 'bell', 'holly', 'mitten', 'cocoa',
  'tinsel', 'elf', 'ginger', 'pine', 'frost', 'ribbon', 'wreath', 'gift', 'reindeer', 'carol',
]

export function randomPassword(): string {
  return `${WORDS[randomInt(WORDS.length)]}-${randomInt(100, 1000)}`
}

function one<T>(sql: string, ...params: (string | number)[]): T | undefined {
  return getDb().prepare(sql).get(...params) as unknown as T | undefined
}

function participants(): DbUser[] {
  return getDb()
    .prepare('select * from users where is_admin = 0 order by name collate nocase')
    .all() as unknown as DbUser[]
}

export function drawStarted(): boolean {
  const r = one<{ c: number }>('select count(*) as c from users where assigned_id is not null')
  return (r?.c ?? 0) > 0
}

// ---------------------------------------------------------------- the draw

export function shuffle<T>(items: T[], rand: (n: number) => number = (n) => randomInt(n)): T[] {
  const a = items.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Puts everybody in one random circle: each person buys for the next one.
// Nobody gets themselves, nobody is left over, and (with 3+ people) nobody
// ends up in a swap-with-each-other pair.
export function makeCycle(ids: number[], rand?: (n: number) => number): [number, number][] {
  if (ids.length < 2) throw new Error('Need at least 2 people')
  const order = shuffle(ids, rand)
  return order.map((giver, i) => [giver, order[(i + 1) % order.length]] as [number, number])
}

function assignAll(people: DbUser[]) {
  const d = getDb()
  const pairs = makeCycle(people.map((p) => p.id))
  d.exec('begin')
  try {
    const upd = d.prepare('update users set assigned_id = ?, revealed = 0 where id = ?')
    for (const [giver, receiver] of pairs) upd.run(receiver, giver)
    d.exec('commit')
  } catch (e) {
    d.exec('rollback')
    throw e
  }
}

// The whole circle is fixed the first time anybody draws, but each person only
// "reveals" their own receiver when they press the button.
export function drawFor(id: number) {
  const me = one<DbUser>('select * from users where id = ?', id)
  if (!me || me.is_admin) fail(403, 'only_participants', 'Only participants can draw')
  if (me.revealed) return
  const people = participants()
  if (people.length < 2) fail(409, 'need_two', 'There need to be at least 2 people')
  const waiting = people.filter((p) => !p.wishes.trim()).map((p) => p.name).join(', ')
  if (waiting) fail(409, 'waiting', `Still waiting for wishes from: ${waiting}`, { names: waiting })
  if (people.some((p) => p.assigned_id === null)) assignAll(people)
  getDb().prepare('update users set revealed = 1 where id = ?').run(id)
}

export function resetDraw() {
  getDb().exec('update users set assigned_id = null, revealed = 0')
}

// ---------------------------------------------------------------- users

export function addUsers(rawNames: string[]) {
  if (drawStarted()) fail(409, 'draw_started', 'The draw has started. Reset it first to change the list of people.')
  const insert = getDb().prepare('insert into users (name, password) values (?, ?)')
  const added: string[] = []
  const skipped: string[] = []
  for (const raw of rawNames) {
    const name = raw.replace(/\s+/g, ' ').trim().slice(0, 40)
    if (!name) continue
    try {
      insert.run(name, randomPassword())
      added.push(name)
    } catch {
      skipped.push(name) // name already exists
    }
  }
  return { added, skipped }
}

export function deleteUser(id: number) {
  if (drawStarted()) fail(409, 'draw_started', 'The draw has started. Reset it first to remove people.')
  const u = one<DbUser>('select * from users where id = ?', id)
  if (!u) fail(404, 'no_such_person', 'No such person')
  if (u.is_admin) fail(400, 'cannot_delete_admin', 'Cannot delete the admin')
  getDb().prepare('delete from users where id = ?').run(id)
}

export function listUsersAdmin() {
  return {
    drawStarted: drawStarted(),
    users: participants().map((p) => ({
      id: p.id,
      name: p.name,
      password: p.password,
      done: p.wishes.trim() !== '',
      revealed: !!p.revealed,
    })),
  }
}

// ---------------------------------------------------------------- login

export function login(name: string, password: string): DbUser | null {
  const u = one<DbUser>('select * from users where name = ?', String(name).trim())
  // Passwords are compared case-insensitively: phone keyboards love capital letters.
  if (!u || u.password.toLowerCase() !== String(password).trim().toLowerCase()) return null
  if (!u.token) {
    u.token = randomBytes(24).toString('hex')
    getDb().prepare('update users set token = ? where id = ?').run(u.token, u.id)
  }
  return u
}

export function userByToken(token: string): DbUser | null {
  if (!token) return null
  return one<DbUser>('select * from users where token = ?', token) ?? null
}

// ---------------------------------------------------------------- wishes + overview

export function setWishes(id: number, text: string) {
  if (text.length > 3000) fail(400, 'too_long', 'That is a bit long (3000 characters max)')
  getDb().prepare('update users set wishes = ? where id = ?').run(text, id)
}

export function overview(id: number): Overview {
  const me = one<DbUser>('select * from users where id = ?', id)
  if (!me) fail(401, 'login_required', 'Please log in')
  if (me.is_admin) {
    return {
      name: me.name, isAdmin: true, wishes: '', people: [], allDone: false,
      drawStarted: drawStarted(), revealed: false, target: null,
    }
  }
  const people = participants()
  const allDone = people.length >= 2 && people.every((p) => p.wishes.trim() !== '')
  let target: Overview['target'] = null
  if (me.revealed && me.assigned_id) {
    const t = one<DbUser>('select * from users where id = ?', me.assigned_id)
    if (t) target = { name: t.name, wishes: t.wishes }
  }
  return {
    name: me.name,
    isAdmin: false,
    wishes: me.wishes,
    people: people.map((p) => ({ name: p.name, done: p.wishes.trim() !== '' })),
    allDone,
    drawStarted: drawStarted(),
    revealed: !!me.revealed,
    target,
  }
}
