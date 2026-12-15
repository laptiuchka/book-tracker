<script setup lang="ts">
import { computed } from 'vue'
import { AppButton } from '@/shared/ui'
import { useThemeStore } from '../model/themeStore'

const themeStore = useThemeStore()

const isDark = computed(() => themeStore.mode === 'dark')
const buttonIcon = computed(() => (isDark.value ? 'pi pi-sun' : 'pi pi-moon'))
const tooltipText = computed(() =>
  isDark.value ? 'Увімкнути світлу тему' : 'Увімкнути темну тему',
)
</script>

<template>
  <AppButton
    :icon="buttonIcon"
    :aria-label="tooltipText"
    :title="tooltipText"
    severity="secondary"
    outlined
    size="small"
    class="theme-toggle"
    @click="themeStore.toggleTheme"
  />
</template>

<style lang="scss" scoped>
.theme-toggle {
  width: 2.25rem;
  height: 2.25rem;
  padding: 0;
  justify-content: center;
}
</style>