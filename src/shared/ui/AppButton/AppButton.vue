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
  transition: transform 0.15s ease, opacity 0.2s ease;

  &:active:not(:disabled) {
    transform: scale(0.98);
  }
}
</style>