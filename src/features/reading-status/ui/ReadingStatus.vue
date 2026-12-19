<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import Select from 'primevue/select'
import { useAuthStore } from '@/entities/auth'
import type { Book } from '@/entities/book'
import {
  useLibraryStore,
  readingStatusLabels,
  type ReadingStatus,
} from '@/entities/library'
import { useConfirmRemoval } from '@/shared/lib'
import { AppButton } from '@/shared/ui'

const props = defineProps<{
  book: Book
}>()

const route = useRoute()
const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()
const libraryStore = useLibraryStore()
const { confirmRemoval } = useConfirmRemoval()

const statusOptions = [
  { label: readingStatusLabels['want-to-read'], value: 'want-to-read' },
  { label: readingStatusLabels.reading, value: 'reading' },
  { label: readingStatusLabels.completed, value: 'completed' },
]

function requireAuth(): boolean {
  if (authStore.isAuthenticated) return true

  toast.add({
    severity: 'warn',
    summary: 'Потрібен вхід',
    detail: 'Увійдіть, щоб додавати книги в обране та змінювати статус читання.',
    life: 3000,
  })
  router.push({ name: 'login', query: { redirect: route.fullPath } })
  return false
}

const selectedStatus = computed<ReadingStatus | null>({
  get: () => (authStore.isAuthenticated ? libraryStore.getStatus(props.book.id) ?? null : null),
  set: (status) => {
    if (!status) return
    if (!requireAuth()) return

    libraryStore.setStatus(props.book, status)
  },
})

function removeFromLibrary() {
  if (!requireAuth()) return

  confirmRemoval({
    header: 'Видалити з бібліотеки?',
    message: `Книгу «${props.book.title}» буде видалено з вашої бібліотеки разом зі статусом читання, оцінкою та відгуком.`,
    onAccept: () => {
      libraryStore.removeBook(props.book.id)
      toast.add({ severity: 'info', summary: 'Книгу видалено з бібліотеки', life: 2500 })
    },
  })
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