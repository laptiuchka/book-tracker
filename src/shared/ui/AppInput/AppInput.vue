<script setup lang="ts">
import InputText from 'primevue/inputtext'

defineProps<{
  modelValue?: string | number
  label?: string
  id?: string
  type?: string
  placeholder?: string
  error?: string
  disabled?: boolean
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <div class="app-input" :class="{ 'app-input--invalid': !!error }">
    <label v-if="label" :for="id" class="app-input__label">
      {{ label }}
    </label>
    <InputText
      :id="id"
      :type="type || 'text'"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :invalid="!!error"
      class="app-input__field"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <small v-if="error" class="app-input__error">
      {{ error }}
    </small>
  </div>
</template>

<style lang="scss" scoped>
.app-input {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  width: 100%;

  &__label {
    font-size: 0.9rem;
    font-weight: 600;
  }

  &__field {
    width: 100%;
    border-radius: 8px;
  }

  &__error {
    color: #ef4444;
    font-size: 0.8rem;
  }
}
</style>