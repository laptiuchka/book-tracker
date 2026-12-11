
<script setup lang="ts">
import { computed } from 'vue'
import Select from 'primevue/select'
import type { Book } from '@/entities/book'
import {
  useLibraryStore,
  readingStatusLabels,
  type ReadingStatus,
} from '@/entities/library'
import { AppButton } from '@/shared/ui'

const props = defineProps<{
  book: Book
}>()

const libraryStore = useLibraryStore()

const statusOptions = [
  { label: readingStatusLabels['want-to-read'], value: 'want-to-read' },
  { label: readingStatusLabels.reading, value: 'reading' },
  { label: readingStatusLabels.completed, value: 'completed' },
]

const selectedStatus = computed<ReadingStatus | null>({
  get: () => libraryStore.getStatus(props.book.id) ?? null,
  set: (status) => {
    if (status) {
      libraryStore.setStatus(props.book, status)
    }
  },
})

function removeFromLibrary() {
  libraryStore.removeBook(props.book.id)
}
</script>

<template>
  <div class="reading-status">
    <label
      class="reading-status__label"
      :for="`reading-status-${book.id}`"
    >
      Статус читання
    </label>

    <div class="reading-status__controls">
      <Select
        v-model="selectedStatus"
        :input-id="`reading-status-${book.id}`"
        :options="statusOptions"
        option-label="label"
        option-value="value"
        placeholder="Додати до бібліотеки"
        class="reading-status__select"
      />

      <AppButton
        v-if="selectedStatus"
        label="Видалити"
        icon="pi pi-trash"
        severity="danger"
        outlined
        @click="removeFromLibrary"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.reading-status {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;

  &__label {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  &__controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  &__select {
    width: 240px;
    max-width: 100%;
  }

  @media (max-width: 640px) {
    &__controls {
      align-items: stretch;
      flex-direction: column;
    }

    &__select {
      width: 100%;
    }
  }
}
</style>
