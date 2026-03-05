import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export type ThemeMode = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'mindcode-theme'

export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>((localStorage.getItem(STORAGE_KEY) as ThemeMode) || 'system')

  const isDark = ref(false)

  function applyTheme() {
    const dark =
      mode.value === 'dark' ||
      (mode.value === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    isDark.value = dark
    const root = document.documentElement
    root.classList.remove('dark', 'light')
    if (mode.value === 'dark') root.classList.add('dark')
    else if (mode.value === 'light') root.classList.add('light')
  }

  function setTheme(newMode: ThemeMode) {
    mode.value = newMode
    localStorage.setItem(STORAGE_KEY, newMode)
    applyTheme()
  }

  // 初始化与系统主题变化时同步
  applyTheme()
  if (typeof window !== 'undefined') {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (mode.value === 'system') applyTheme()
    })
  }

  return { mode, isDark, setTheme, applyTheme }
})
