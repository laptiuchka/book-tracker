<script setup lang="ts">
import Button from 'primevue/button'

defineProps<{
  label?: string
  icon?: string
  type?: 'button' | 'submit' | 'reset'
  severity?: 'secondary' | 'success' | 'info' | 'warn' | 'danger' | 'contrast'
  outlined?: boolean
  text?: boolean
  loading?: boolean
  disabled?: boolean
  size?: 'small' | 'large'
}>()

defineEmits<{
  click: [event: MouseEvent]
}>()
</script>

<template>
  <Button
    class="app-button"
    :label="label"
    :icon="icon"
    :type="type || 'button'"
    :severity="severity"
    :outlined="outlined"
    :text="text"
    :loading="loading"
    :disabled="disabled"
    :size="size"
    @click="$emit('click', $event)"
  >
    <slot />
  </Button>
</template>

<style lang="scss" scoped>
.app-button {
  border-radius: 8px;
  font-weight: 600;
  transition: transform 0.15s ease, opacity 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;

  &:active:not(:disabled) {
    transform: scale(0.98);
  }

  &.p-button-outlined:not(.p-button-danger):not(.p-button-secondary):not(.p-button-success):not(.p-button-warn):not(.p-button-info) {
    color: var(--accent-color);
    border-color: var(--accent-color);
    background-color: transparent;

    &:hover:not(:disabled) {
      background-color: var(--accent-soft);
      border-color: var(--accent-color);
      color: var(--accent-color);
    }

    &:focus-visible {
      outline: 2px solid var(--accent-color);
      outline-offset: 2px;
    }
  }
}
</style>