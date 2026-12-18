import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export type ThemeMode = 'light' | 'dark'

export const useThemeStore = defineStore(
  'theme',
  () => {
    const mode = ref<ThemeMode>('light')

    function applyTheme(currentMode: ThemeMode) {
      if (typeof document === 'undefined') return
      document.documentElement.setAttribute('data-theme', currentMode)
      document.documentElement.classList.toggle('dark', currentMode === 'dark')
    }

    function toggleTheme() {
      mode.value = mode.value === 'light' ? 'dark' : 'light'
    }

    function initTheme() {
      applyTheme(mode.value)
    }

    watch(mode, (newMode) => {
      applyTheme(newMode)
    }, { immediate: true })

    return {
      mode,
      toggleTheme,
      initTheme,
    }
  },
  {
    persist: true,
  },
)