<script setup lang="ts">
type Me = {
  name: string
  isAdmin: boolean
  wishes: string
  people: { name: string; done: boolean }[]
  allDone: boolean
  drawStarted: boolean
  revealed: boolean
  target: { name: string; wishes: string } | null
}

const { t, errText } = useT()

const me = ref<Me | null>(null)
const ready = ref(false)
const form = reactive({ name: '', password: '' })
const draft = ref('')
const error = ref('')
const saved = ref(false)
const busy = ref(false)

async function load() {
  try {
    const data = await $fetch<Me>('/api/me')
    if (data.isAdmin) {
      await navigateTo('/admin')
      return
    }
    me.value = data
    draft.value = data.wishes
  } catch {
    me.value = null
  }
  ready.value = true
}

async function refresh() {
  me.value = await $fetch<Me>('/api/me')
}

async function login() {
  error.value = ''
  busy.value = true
  try {
    await $fetch('/api/login', { method: 'POST', body: { name: form.name, password: form.password } })
    form.password = ''
    await load()
  } catch (e) {
    error.value = errText(e)
  } finally {
    busy.value = false
  }
}

async function logout() {
  await $fetch('/api/logout', { method: 'POST' })
  me.value = null
  draft.value = ''
  saved.value = false
}

async function save() {
  error.value = ''
  saved.value = false
  busy.value = true
  try {
    me.value = await $fetch<Me>('/api/wishes', { method: 'PUT', body: { wishes: draft.value } })
    saved.value = true
  } catch (e) {
    error.value = errText(e)
  } finally {
    busy.value = false
  }
}

async function draw() {
  error.value = ''
  busy.value = true
  try {
    me.value = await $fetch<Me>('/api/draw', { method: 'POST' })
  } catch (e) {
    error.value = errText(e)
    refresh().catch(() => {})
  } finally {
    busy.value = false
  }
}

const doneCount = computed(() => me.value?.people.filter((p) => p.done).length ?? 0)
const dirty = computed(() => (me.value ? draft.value !== me.value.wishes : false))

// While waiting for others, peek at progress every 20 seconds.
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  load()
  timer = setInterval(() => {
    if (me.value && !me.value.target) refresh().catch(() => {})
  }, 20000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <main>
    <p v-if="!ready" class="muted center">{{ t('common.loading') }}</p>

    <form v-else-if="!me" class="card login" @submit.prevent="login">
      <h2>{{ t('login.title') }}</h2>
      <label>
        {{ t('login.name') }}
        <input v-model="form.name" autocomplete="username" autocapitalize="none" autocorrect="off" required />
      </label>
      <label>
        {{ t('login.password') }}
        <input
          v-model="form.password"
          type="password"
          autocomplete="current-password"
          autocapitalize="none"
          autocorrect="off"
          required
        />
      </label>
      <p v-if="error" class="error">{{ error }}</p>
      <button class="block" :disabled="busy">{{ t('login.submit') }}</button>
      <p class="muted">{{ t('login.hint') }}</p>
    </form>

    <template v-else>
      <div class="bar">
        <span>{{ t('home.hi', { name: me.name }) }}</span>
        <button class="link" @click="logout">{{ t('common.logout') }}</button>
      </div>

      <section class="card">
        <h2><span class="step">1</span>{{ t('wishes.title') }}</h2>
        <textarea v-model="draft" rows="7" maxlength="3000" :placeholder="t('wishes.placeholder')" />
        <p v-if="error" class="error">{{ error }}</p>
        <button :disabled="busy || !dirty" @click="save">{{ t('wishes.save') }}</button>
        <span v-if="saved && !dirty" class="ok">{{ t('wishes.saved') }}</span>
        <p class="muted">{{ t('wishes.hint') }}</p>
      </section>

      <section class="card">
        <h2><span class="step">2</span>{{ t('draw.title') }}</h2>

        <template v-if="me.target">
          <div class="tag">
            <span class="tag-hole" aria-hidden="true" />
            <p class="tag-label">{{ t('draw.buyingFor') }}</p>
            <h3 class="target">{{ me.target.name }}</h3>
            <p v-if="me.target.wishes.trim()" class="wishes">{{ me.target.wishes }}</p>
          </div>
          <p class="muted secret">🤫 {{ t('draw.secret') }}</p>
        </template>

        <template v-else-if="me.allDone">
          <div class="ready">
            <div class="gift" aria-hidden="true">🎁</div>
            <p>{{ t('draw.ready') }}</p>
            <p v-if="error" class="error">{{ error }}</p>
            <button class="big" :disabled="busy" @click="draw">{{ t('draw.button') }}</button>
          </div>
        </template>

        <template v-else>
          <p v-if="me.people.length < 2">{{ t('draw.notAll') }}</p>
          <template v-else>
            <p>{{ t('draw.waiting') }}</p>
            <div class="progress" role="progressbar" :aria-valuenow="doneCount" :aria-valuemax="me.people.length">
              <div class="progress-fill" :style="{ width: (doneCount / me.people.length) * 100 + '%' }" />
            </div>
            <p class="progress-text">{{ doneCount }} / {{ me.people.length }}</p>
            <ul class="people">
              <li v-for="p in me.people" :key="p.name" :class="{ done: p.done }">
                <span class="dot" aria-hidden="true">{{ p.done ? '✓' : '' }}</span>{{ p.name }}
              </li>
            </ul>
          </template>
        </template>
      </section>
    </template>
  </main>
</template>
