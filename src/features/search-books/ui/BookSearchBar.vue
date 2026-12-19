<script setup lang="ts">
import Select from 'primevue/select'
import { AppButton, AppInput } from '@/shared/ui'

export type BookSortOption = '' | 'new' | 'old' | 'rating'

defineProps<{
  query: string
  sort: BookSortOption
  subject?: string
  disabled?: boolean
}>()

defineEmits<{
  'update:query': [value: string]
  'update:sort': [value: BookSortOption]
  'clear-subject': []
  reset: []
}>()

const sortOptions: Array<{ label: string; value: BookSortOption }> = [
  { label: 'За релевантністю', value: '' },
  { label: 'Спочатку новіші', value: 'new' },
  { label: 'Спочатку старіші', value: 'old' },
  { label: 'За рейтингом', value: 'rating' },
]
</script>

<template>
  <div class="book-search-bar">
    <div class="book-search-bar__input">
      <i class="pi pi-search book-search-bar__icon" aria-hidden="true" />
      <AppInput
        :model-value="query"
        placeholder="Пошук книг за назвою або автором (мінімум 3 символи)..."
        @update:model-value="$emit('update:query', $event)"
      />
    </div>

    <div class="book-search-bar__controls">
      <Select
        :model-value="sort"
        :options="sortOptions"
        option-label="label"
        option-value="value"
        :disabled="disabled"
        class="book-search-bar__select"
        @update:model-value="$emit('update:sort', $event)"
      />

      <AppButton
        v-if="query || sort || subject"
        label="Скинути"
        icon="pi pi-times"
        severity="secondary"
        outlined
        :disabled="disabled"
        @click="$emit('reset')"
      />
    </div>

    <div v-if="subject" class="book-search-bar__subject">
      <span>Категорія:</span>

      <button
        type="button"
        class="book-search-bar__subject-tag"
        :aria-label="`Прибрати категорію ${subject}`"
        :disabled="disabled"
        @click="$emit('clear-subject')"
      >
        {{ subject }}
        <i class="pi pi-times" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.book-search-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  background-color: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;

  &__input {
    position: relative;
    flex: 1 1 320px;

    :deep(.app-input__field) {
      padding-left: 2.35rem;
    }
  }

  &__icon {
    position: absolute;
    left: 0.85rem;
    top: 50%;
    transform: translateY(-50%);
    color: var(--text-secondary);
    font-size: 0.95rem;
    pointer-events: none;
    z-index: 1;
  }

  &__controls {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  &__select {
    min-width: 190px;
    border-radius: 8px;
  }

  &__subject {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    font-size: 0.875rem;
    color: var(--text-secondary);
  }

  &__subject-tag {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    max-width: 100%;
    padding: 0.4rem 0.75rem;
    border: 1px solid var(--border-color);
    border-radius: 6px;
    background-color: var(--accent-soft);
    color: var(--accent-color);
    font: inherit;
    overflow-wrap: anywhere;
    cursor: pointer;

    &:hover:not(:disabled) {
      border-color: var(--accent-color);
    }

    &:focus-visible {
      outline: 2px solid var(--accent-color);
      outline-offset: 2px;
    }

    &:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .pi {
      font-size: 0.75rem;
    }
  }
}

@media (max-width: 640px) {
  .book-search-bar {
    flex-direction: column;
    align-items: stretch;
    padding: 0.75rem;

    &__input {
      flex: none;
      width: 100%;
      min-width: 0;
    }

    &__controls {
      flex-direction: column;
      align-items: stretch;
    }

    &__select {
      width: 100%;
      min-width: 0;
    }
  }
}
</style>