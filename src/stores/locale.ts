import { defineStore } from 'pinia'
import { ref } from 'vue'

export type Locale = 'zh' | 'en'

const STORAGE_KEY = 'mindcode-locale'

export const useLocaleStore = defineStore('locale', () => {
  const locale = ref<Locale>((localStorage.getItem(STORAGE_KEY) as Locale) || 'zh')

  function setLocale(newLocale: Locale) {
    locale.value = newLocale
    localStorage.setItem(STORAGE_KEY, newLocale)
  }

  return { locale, setLocale }
})
