<script setup lang="ts">
// Android/Chrome: shows an "Install app" button. iPhone: shows how to Add to Home Screen.
const { t } = useT()
const deferred = ref<any>(null)
const isIos = ref(false)
const installed = ref(true) // hidden until we know better

onMounted(() => {
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true
  installed.value = standalone
  isIos.value =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred.value = e
  })
  window.addEventListener('appinstalled', () => {
    installed.value = true
  })
})

async function install() {
  if (!deferred.value) return
  deferred.value.prompt()
  await deferred.value.userChoice
  deferred.value = null
}
</script>

<template>
  <section v-if="!installed && (deferred || isIos)" class="card install">
    <template v-if="deferred">
      <p>{{ t('install.android') }}</p>
      <button @click="install">{{ t('install.button') }}</button>
    </template>
    <p v-else>{{ t('install.ios') }}</p>
  </section>
</template>
