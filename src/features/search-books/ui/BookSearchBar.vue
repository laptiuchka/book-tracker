<script setup lang="ts">
import Select from 'primevue/select'
import { AppButton, AppInput } from '@/shared/ui'

export type BookSortOption = '' | 'new' | 'old' | 'rating'

defineProps<{
  query: string
  sort: BookSortOption
  disabled?: boolean
}>()

defineEmits<{
  'update:query': [value: string]
  'update:sort': [value: BookSortOption]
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
      <AppInput
        :model-value="query"
        placeholder="Пошук книг за назвою або автором (наприклад, Harry Potter)..."
        :disabled="disabled"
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
        v-if="query || sort"
        label="Скинути"
        icon="pi pi-times"
        severity="secondary"
        outlined
        :disabled="disabled"
        @click="$emit('reset')"
      />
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
    flex: 1 1 320px;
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