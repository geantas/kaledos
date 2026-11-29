// Picks the language before the first screen shows: saved choice, else the phone's language, else English.
export default defineNuxtPlugin(() => {
  const lang = useState<Lang>('lang', () => 'en')
  let saved: string | null = null
  try {
    saved = localStorage.getItem('lang')
  } catch {}
  const phone = (navigator.language || 'en').slice(0, 2).toLowerCase()
  const pick = [saved, phone].find((l) => l === 'en' || l === 'lt' || l === 'ru')
  lang.value = (pick as Lang) || 'en'
  document.documentElement.lang = lang.value
})
