<script setup lang="ts">
type AdminUser = { id: number; name: string; password: string; done: boolean; revealed: boolean }
type Admin = { drawStarted: boolean; users: AdminUser[] }

const { t, errText } = useT()

const data = ref<Admin | null>(null)
const names = ref('')
const error = ref('')
const info = ref('')
const copied = ref(false)

async function load() {
  try {
    const m = await $fetch<{ isAdmin: boolean }>('/api/me')
    if (!m.isAdmin) {
      await navigateTo('/')
      return
    }
    data.value = await $fetch<Admin>('/api/admin/users')
  } catch {
    await navigateTo('/')
  }
}

async function add() {
  error.value = ''
  info.value = ''
  try {
    const r = await $fetch<{ added: string[]; skipped: string[] }>('/api/admin/users', {
      method: 'POST',
      body: { names: names.value },
    })
    info.value =
      t('admin.added', { n: r.added.length }) +
      (r.skipped.length ? `. ${t('admin.skipped', { names: r.skipped.join(', ') })}` : '')
    names.value = ''
    await load()
  } catch (e) {
    error.value = errText(e)
  }
}

async function remove(u: AdminUser) {
  if (!confirm(t('admin.confirmDelete', { name: u.name }))) return
  error.value = ''
  info.value = ''
  try {
    await $fetch(`/api/admin/users/${u.id}`, { method: 'DELETE' })
    await load()
  } catch (e) {
    error.value = errText(e)
  }
}

async function reset() {
  if (!confirm(t('admin.confirmReset'))) return
  error.value = ''
  info.value = ''
  try {
    await $fetch('/api/admin/reset', { method: 'POST' })
    info.value = t('admin.resetDone')
    await load()
  } catch (e) {
    error.value = errText(e)
  }
}

async function logout() {
  await $fetch('/api/logout', { method: 'POST' })
  await navigateTo('/')
}

const doneCount = computed(() => data.value?.users.filter((u) => u.done).length ?? 0)
const drawnCount = computed(() => data.value?.users.filter((u) => u.revealed).length ?? 0)

async function copyAll() {
  const lines = (data.value?.users ?? []).map((u) => `${u.name}: ${u.password}`).join('\n')
  await navigator.clipboard.writeText(`${t('admin.copyHeader', { url: location.origin })}\n\n${lines}`)
  copied.value = true
  setTimeout(() => (copied.value = false), 2000)
}

onMounted(load)
</script>

<template>
  <main>
    <div class="bar">
      <span>{{ t('admin.organiser') }}</span>
      <button class="link" @click="logout">{{ t('common.logout') }}</button>
    </div>

    <p v-if="!data" class="muted center">{{ t('common.loading') }}</p>

    <template v-else>
      <section class="card">
        <h2>{{ t('admin.addTitle') }}</h2>
        <textarea
          v-model="names"
          rows="4"
          :placeholder="t('admin.addPlaceholder')"
          :disabled="data.drawStarted"
        />
        <button :disabled="data.drawStarted || !names.trim()" @click="add">{{ t('admin.addButton') }}</button>
        <p v-if="data.drawStarted" class="muted">{{ t('admin.locked') }}</p>
        <p v-if="info" class="ok">{{ info }}</p>
        <p v-if="error" class="error">{{ error }}</p>
      </section>

      <section class="card">
        <h2>{{ t('admin.people', { n: data.users.length }) }}</h2>
        <p v-if="!data.users.length" class="muted">{{ t('admin.nobody') }}</p>
        <div v-else class="table-wrap"><table>
          <thead>
            <tr>
              <th>{{ t('admin.colName') }}</th>
              <th>{{ t('admin.colPassword') }}</th>
              <th>{{ t('admin.colWishes') }}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in data.users" :key="u.id">
              <td>{{ u.name }}</td>
              <td class="pw">{{ u.password }}</td>
              <td><span class="pill" :class="{ done: u.done }">{{ u.done ? '✓' : '…' }}</span></td>
              <td><button class="ghost small" :disabled="data.drawStarted" @click="remove(u)">✕</button></td>
            </tr>
          </tbody>
        </table></div>
        <p class="muted">
          {{ t('admin.stats', { done: doneCount, drawn: drawnCount, total: data.users.length }) }}
        </p>
        <button v-if="data.users.length" class="ghost" @click="copyAll">
          {{ copied ? t('admin.copied') : t('admin.copy') }}
        </button>
      </section>

      <section class="card">
        <h2>{{ t('admin.drawTitle') }}</h2>
        <p class="muted">{{ t('admin.drawInfo') }}</p>
        <button class="ghost" :disabled="!data.drawStarted" @click="reset">{{ t('admin.reset') }}</button>
      </section>
    </template>
  </main>
</template>
