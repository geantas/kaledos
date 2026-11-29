<script setup lang="ts">
// Purely decorative falling snow. Values are randomised once on mount.
const flakes = ref<{ left: number; size: number; delay: number; duration: number; drift: number; opacity: number }[]>([])

onMounted(() => {
  flakes.value = Array.from({ length: 42 }, () => ({
    left: Math.random() * 100,
    size: 2 + Math.random() * 5,
    delay: -Math.random() * 20,
    duration: 10 + Math.random() * 14,
    drift: -30 + Math.random() * 60,
    opacity: 0.35 + Math.random() * 0.55,
  }))
})
</script>

<template>
  <div class="snow" aria-hidden="true">
    <span
      v-for="(f, i) in flakes"
      :key="i"
      :style="{
        left: f.left + '%',
        width: f.size + 'px',
        height: f.size + 'px',
        opacity: f.opacity,
        animationDelay: f.delay + 's',
        animationDuration: f.duration + 's',
        '--drift': f.drift + 'px',
      }"
    />
  </div>
</template>
