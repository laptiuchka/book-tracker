<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'

import { BookCard } from '@/entities/book'
import { readingStatusLabels, useLibraryStore } from '@/entities/library'
import { LibraryFilters, useLibraryFilters } from '@/features/filter-library'
import { ReadingStatus } from '@/features/reading-status'
import { AppButton, AppStateBox } from '@/shared/ui'

const router = useRouter()
const libraryStore = useLibraryStore()
const { books, totalBooks } = storeToRefs(libraryStore)

const { status, sort, counts, filteredBooks, hasActiveFilters, resetFilters } =
    useLibraryFilters(books)

const isLibraryEmpty = computed(() => totalBooks.value === 0)

const emptyTitle = computed(() => {
  if (isLibraryEmpty.value) return 'Ваша бібліотека поки порожня'
  if (status.value === 'all') return 'Нічого не знайдено'
  return `Немає книг зі статусом «${readingStatusLabels[status.value]}»`
})

const emptyDescription = computed(() =>
    isLibraryEmpty.value
        ? 'Знайдіть книгу в каталозі та оберіть для неї статус читання'
        : 'Оберіть інший статус або скиньте фільтри',
)

function openBookDetails(bookId: string) {
  router.push({ name: 'book-details', params: { id: bookId } })
}

function openCatalog() {
  router.push({ name: 'catalog' })
}
</script>

<template>
  <section class="my-library-page">
    <header class="my-library-page__header">
      <div>
        <h1 class="my-library-page__title">Моя бібліотека</h1>
        <p class="my-library-page__subtitle">
          Книги, які ви читаєте, плануєте прочитати або вже прочитали
        </p>
      </div>
      <span v-if="!isLibraryEmpty" class="my-library-page__counter">
        У бібліотеці: {{ totalBooks }}
      </span>
    </header>

    <LibraryFilters
      v-if="!isLibraryEmpty"
      v-model:status="status"
      v-model:sort="sort"
      :counts="counts"
      :can-reset="hasActiveFilters"
      @reset="resetFilters"
    />

    <AppStateBox
      :empty="!filteredBooks.length"
      :empty-title="emptyTitle"
      :empty-description="emptyDescription"
    >
      <TransitionGroup name="library-list" tag="div" class="my-library-page__grid">
        <BookCard
          v-for="book in filteredBooks"
          :key="book.id"
          :book="book"
          @select="openBookDetails"
        >
          <template #actions>
            <div class="my-library-page__card-actions">
              <ReadingStatus :book="book" />
              <AppButton
                label="Детальніше"
                icon="pi pi-arrow-right"
                size="small"
                outlined
                class="my-library-page__details-btn"
                @click="openBookDetails(book.id)"
              />
            </div>
          </template>
        </BookCard>
      </TransitionGroup>
    </AppStateBox>

    <div v-if="isLibraryEmpty" class="my-library-page__cta">
      <AppButton label="Перейти до каталогу" icon="pi pi-search" @click="openCatalog" />
    </div>
  </section>
</template>

<style lang="scss" scoped>
.my-library-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 1rem;
  }

  &__title {
    margin: 0;
    font-size: 1.85rem;
    font-weight: 800;
    color: var(--text-primary);
  }

  &__subtitle {
    margin: 0.35rem 0 0;
    color: var(--text-secondary);
  }

  &__counter {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-secondary);
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 1.25rem;
  }

  &__card-actions {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    width: 100%;
  }

  &__details-btn {
    width: 100%;
  }

  &__cta {
    display: flex;
    justify-content: center;
  }
}

.library-list-enter-active,
.library-list-leave-active {
  transition: all 0.25s ease;
}

.library-list-enter-from,
.library-list-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>