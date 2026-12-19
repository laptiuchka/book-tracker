<script setup lang="ts">
import { computed } from 'vue'
import Select from 'primevue/select'
import { AppButton, AppInput } from '@/shared/ui'

export type BookSortOption = '' | 'new' | 'old' | 'rating'

const props = defineProps<{
  query: string
  sort: BookSortOption
  subject?: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:query': [value: string]
  'update:sort': [value: BookSortOption]
  'update:subject': [value: string]
  reset: []
}>()

const sortOptions: Array<{ label: string; value: BookSortOption }> = [
  { label: 'За релевантністю', value: '' },
  { label: 'Спочатку новіші', value: 'new' },
  { label: 'Спочатку старіші', value: 'old' },
  { label: 'За рейтингом', value: 'rating' },
]

const genreOptions: Array<{ label: string; value: string }> = [
  { label: 'Фентезі', value: 'Fantasy' },
  { label: 'Наукова фантастика', value: 'Science fiction' },
  { label: 'Детектив', value: 'Mystery' },
  { label: 'Трилер', value: 'Thriller' },
  { label: 'Романтика', value: 'Romance' },
  { label: 'Жахи', value: 'Horror' },
  { label: 'Історія', value: 'History' },
  { label: 'Біографія', value: 'Biography' },
  { label: 'Поезія', value: 'Poetry' },
  { label: 'Дитяча література', value: 'Children' },
  { label: 'Філософія', value: 'Philosophy' },
  { label: 'Психологія', value: 'Psychology' },
  { label: 'Наука', value: 'Science' },
  { label: 'Бізнес', value: 'Business' },
]

const subjectOptions = computed(() => {
  const current = props.subject?.trim()
  if (!current) return genreOptions

  const exists = genreOptions.some(
      (option) => option.value.toLowerCase() === current.toLowerCase(),
  )

  return exists ? genreOptions : [{ label: current, value: current }, ...genreOptions]
})

function onSubjectChange(value: string | null | undefined) {
  emit('update:subject', value ?? '')
}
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
          :model-value="subject || null"
          :options="subjectOptions"
          option-label="label"
          option-value="value"
          placeholder="Усі жанри"
          show-clear
          :disabled="disabled"
          aria-label="Жанр"
          class="book-search-bar__select"
          @update:model-value="onSubjectChange"
      />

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