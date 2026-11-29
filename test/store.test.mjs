// Run with: npm test   (needs Node 22.13+; uses the built-in test runner and in-memory SQLite)
import test from 'node:test'
import assert from 'node:assert/strict'

process.env.DB_PATH = ':memory:'
process.env.ADMIN_PASSWORD = 'secret'

const s = await import('../server/utils/store.ts')

function fresh(names = ['Anna', 'Ben', 'Carla', 'Dovydas', 'Egle', 'Felix', 'Gintas']) {
  s.closeDb()
  s.addUsers(names)
  return Object.fromEntries(s.listUsersAdmin().users.map((u) => [u.name, u]))
}

function loginAs(user) {
  return s.login(user.name, user.password)
}

test('makeCycle: valid for every group size, no self, one circle', () => {
  for (let n = 2; n <= 12; n++) {
    const ids = Array.from({ length: n }, (_, i) => i + 1)
    for (let run = 0; run < 300; run++) {
      const pairs = s.makeCycle(ids)
      const next = new Map(pairs)
      assert.equal(next.size, n)
      assert.equal(new Set(next.values()).size, n, 'everyone is received exactly once')
      for (const [giver, receiver] of pairs) assert.notEqual(giver, receiver)
      // follow the chain: must visit everybody before returning to the start
      let cur = ids[0]
      let steps = 0
      do {
        cur = next.get(cur)
        steps++
      } while (cur !== ids[0])
      assert.equal(steps, n, 'a single circle')
      if (n > 2) for (const [g, r] of pairs) assert.notEqual(next.get(r), g, 'no 2-person swaps')
    }
  }
})

test('makeCycle rejects a group of one', () => {
  assert.throws(() => s.makeCycle([1]))
})

test('login: case-insensitive, wrong password rejected, token is stable', () => {
  const u = fresh()
  const a = s.login('anna', u.Anna.password.toUpperCase())
  assert.ok(a?.token)
  assert.equal(s.login('Anna', 'nope'), null)
  assert.equal(s.login('Nobody', 'x'), null)
  assert.equal(s.login('Anna', u.Anna.password).token, a.token)
  assert.equal(s.userByToken(a.token).name, 'Anna')
  assert.ok(s.login('admin', 'secret')?.is_admin)
})

test('adding names: duplicates and "admin" are skipped', () => {
  s.closeDb()
  const r = s.addUsers(['Anna', 'anna', ' Ben ', '', 'Admin'])
  assert.deepEqual(r.added, ['Anna', 'Ben'])
  assert.deepEqual(r.skipped, ['anna', 'Admin'])
})

test('full flow: draw only after everybody wrote wishes, everyone gets someone else', () => {
  const u = fresh()
  const users = Object.values(u).map(loginAs)

  // nobody can draw yet
  assert.throws(() => s.drawFor(users[0].id), (e) => e.status === 409)
  s.setWishes(users[0].id, 'socks')
  assert.equal(s.overview(users[0].id).allDone, false)

  // everyone writes wishes (one stays blank/whitespace first)
  s.setWishes(users[1].id, '   ')
  for (const user of users.slice(2)) s.setWishes(user.id, `wishes of ${user.name}`)
  assert.throws(
    () => s.drawFor(users[0].id),
    (e) => e.status === 409 && e.code === 'waiting' && e.params.names === 'Ben',
  )
  s.setWishes(users[1].id, 'a book')
  assert.equal(s.overview(users[0].id).allDone, true)

  // everybody draws
  const received = []
  for (const user of users) {
    assert.equal(s.overview(user.id).target, null)
    s.drawFor(user.id)
    const t = s.overview(user.id).target
    assert.ok(t, 'has a target')
    assert.notEqual(t.name, user.name, 'not themselves')
    assert.match(t.wishes, /\S/)
    received.push(t.name)
  }
  assert.equal(new Set(received).size, users.length, 'everyone is drawn exactly once')

  // drawing again changes nothing; target is still shown on later logins
  const before = s.overview(users[3].id).target
  s.drawFor(users[3].id)
  assert.deepEqual(s.overview(users[3].id).target, before)

  // target sees updated wishes
  const owner = users.find((x) => x.name === before.name)
  s.setWishes(owner.id, 'changed my mind: chocolate')
  assert.equal(s.overview(users[3].id).target.wishes, 'changed my mind: chocolate')
})

test('after the draw starts the list is locked until reset', () => {
  const u = fresh(['Anna', 'Ben', 'Carla'])
  const users = Object.values(u).map(loginAs)
  for (const user of users) s.setWishes(user.id, 'x')
  s.drawFor(users[0].id)
  assert.equal(s.listUsersAdmin().drawStarted, true)
  assert.throws(() => s.addUsers(['Zed']), (e) => e.status === 409)
  assert.throws(() => s.deleteUser(users[1].id), (e) => e.status === 409)

  s.resetDraw()
  assert.equal(s.listUsersAdmin().drawStarted, false)
  assert.equal(s.overview(users[0].id).target, null)
  assert.deepEqual(s.addUsers(['Zed']).added, ['Zed'])
})

test('admin cannot draw or be deleted; wishes limit enforced', () => {
  fresh(['Anna', 'Ben'])
  const admin = s.login('admin', 'secret')
  assert.throws(() => s.drawFor(admin.id), (e) => e.status === 403)
  assert.throws(() => s.deleteUser(admin.id), (e) => e.status === 400)
  assert.equal(s.overview(admin.id).isAdmin, true)
  const anna = s.login('Anna', s.listUsersAdmin().users[0].password)
  assert.throws(() => s.setWishes(anna.id, 'x'.repeat(3001)), (e) => e.status === 400)
})

test('two-person group works', () => {
  const u = fresh(['Anna', 'Ben'])
  const [a, b] = Object.values(u).map(loginAs)
  s.setWishes(a.id, 'a')
  s.setWishes(b.id, 'b')
  s.drawFor(a.id)
  s.drawFor(b.id)
  assert.equal(s.overview(a.id).target.name, 'Ben')
  assert.equal(s.overview(b.id).target.name, 'Anna')
})
