<script setup lang="ts">
import { computed } from 'vue'
import { AppButton } from '@/shared/ui'
import { useThemeStore } from '../model/themeStore'

const themeStore = useThemeStore()

const isDark = computed(() => themeStore.mode === 'dark')
const buttonIcon = computed(() => (isDark.value ? 'pi pi-sun' : 'pi pi-moon'))
const buttonLabel = computed(() => (isDark.value ? 'Світла' : 'Темна'))
const ariaLabel = computed(() =>
  isDark.value ? 'Увімкнути світлу тему' : 'Увімкнути темну тему',
)
</script>

<template>
  <AppButton
    :icon="buttonIcon"
    :label="buttonLabel"
    :aria-label="ariaLabel"
    severity="secondary"
    outlined
    size="small"
    class="theme-toggle"
    @click="themeStore.toggleTheme"
  />
</template>

<style lang="scss" scoped>
.theme-toggle {
  white-space: nowrap;
}
</style>