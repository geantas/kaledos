<script setup lang="ts">
const { lang, t, setLang } = useT()

onMounted(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  }
})
</script>

<template>
  <Snowfall />
  <div class="wrap">
    <header class="hero">
      <div class="ornament" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="56" height="56">
          <defs>
            <radialGradient id="orn" cx="38%" cy="35%" r="70%">
              <stop offset="0" stop-color="#ff8a7a" />
              <stop offset="0.55" stop-color="#d6372a" />
              <stop offset="1" stop-color="#7d1410" />
            </radialGradient>
          </defs>
          <rect x="27" y="6" width="10" height="8" rx="2" fill="#e9c46a" />
          <path d="M32 2 v5" stroke="#e9c46a" stroke-width="2" stroke-linecap="round" />
          <circle cx="32" cy="38" r="24" fill="url(#orn)" />
          <path d="M10 34 q22 10 44 0" stroke="#f6dc94" stroke-width="3" fill="none" opacity=".9" />
          <path d="M11 44 q21 9 42 0" stroke="#f6dc94" stroke-width="2" fill="none" stroke-dasharray="2 5" stroke-linecap="round" />
          <ellipse cx="24" cy="28" rx="6" ry="4" fill="#fff" opacity=".35" transform="rotate(-30 24 28)" />
        </svg>
      </div>
      <h1>{{ t('app.title') }}</h1>
      <nav class="langs">
        <button v-for="l in LANGS" :key="l.code" :class="{ on: lang === l.code }" @click="setLang(l.code)">
          {{ l.label }}
        </button>
      </nav>
    </header>
    <NuxtPage />
    <InstallHint />
  </div>
</template>
