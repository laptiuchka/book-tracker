<script setup lang="ts">
import ProgressSpinner from 'primevue/progressspinner'
import AppButton from '../AppButton/AppButton.vue'

defineProps<{
  loading?: boolean
  error?: string | null
  empty?: boolean
  emptyTitle?: string
  emptyDescription?: string
}>()

defineEmits<{
  retry: []
}>()
</script>

<template>
  <div v-if="loading" class="app-state-box app-state-box--loading">
    <ProgressSpinner style="width: 48px; height: 48px" :stroke-width="4" />
    <p class="app-state-box__text">Завантаження даних...</p>
  </div>

  <div v-else-if="error" class="app-state-box app-state-box--error">
    <i class="pi pi-exclamation-circle app-state-box__icon app-state-box__icon--error" />
    <h3 class="app-state-box__title">Виникла помилка</h3>
    <p class="app-state-box__text">{{ error }}</p>
    <AppButton label="Спробувати ще раз" icon="pi pi-refresh" @click="$emit('retry')" />
  </div>

  <div v-else-if="empty" class="app-state-box app-state-box--empty">
    <i class="pi pi-inbox app-state-box__icon" />
    <h3 class="app-state-box__title">{{ emptyTitle || 'Нічого не знайдено' }}</h3>
    <p class="app-state-box__text">{{ emptyDescription || 'Спробуйте змінити параметри пошуку' }}</p>
  </div>

  <slot v-else />
</template>

<style lang="scss" scoped>
.app-state-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 3rem 1.5rem;
  gap: 0.75rem;
  border-radius: 12px;
  border: 1px dashed var(--border-color);
  background-color: var(--bg-card);

  &__icon {
    font-size: 2.5rem;
    color: var(--text-secondary);

    &--error {
      color: #ef4444;
    }
  }

  &__title {
    margin: 0;
    font-size: 1.2rem;
    color: var(--text-primary);
  }

  &__text {
    margin: 0;
    color: var(--text-secondary);
    max-width: 400px;
  }
}
</style>