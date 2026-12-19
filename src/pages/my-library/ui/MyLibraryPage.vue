<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'

import { BookCard } from '@/entities/book'
import { readingStatusLabels, useLibraryStore } from '@/entities/library'
import { useNoteStore } from '@/entities/note'
import { LibraryFilters, useLibraryFilters } from '@/features/filter-library'
import { ReadingStatus } from '@/features/reading-status'
import { FavoriteToggle } from '@/features/toggle-favorite'
import { AppButton, AppStateBox } from '@/shared/ui'

const route = useRoute()
const router = useRouter()
const libraryStore = useLibraryStore()
const noteStore = useNoteStore()
const { books, totalBooks } = storeToRefs(libraryStore)
const { notes } = storeToRefs(noteStore)

const activeTab = ref<'books' | 'notes'>(
  route.query.tab === 'notes' ? 'notes' : 'books',
)

watch(
  () => route.query.tab,
  (tab) => {
    activeTab.value = tab === 'notes' ? 'notes' : 'books'
  },
)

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
    ? 'Знайдіть книгу в каталогу та оберіть для неї статус читання'
    : 'Оберіть інший статус або скиньте фільтри',
)

const allNotesWithBooks = computed(() => {
  return [...notes.value]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map((note) => {
      const libraryBook = books.value.find((item) => item.id === note.bookId)
      return {
        ...note,
        bookTitle: libraryBook?.title ?? 'Перейти до книги',
      }
    })
})

function getNotesCount(bookId: string): number {
  return noteStore.getByBook(bookId).length
}

function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function openBookDetails(bookId: string, source: 'books' | 'notes' = activeTab.value) {
  router.push({
    name: 'book-details',
    params: { id: bookId },
    query: { from: source === 'notes' ? 'notes' : 'library' },
  })
}

function openCatalog() {
  router.push({ name: 'catalog' })
}
</script>

<template>
  <section class="my-library-page">
    <div class="my-library-page__back">
      <AppButton
        label="Назад до каталогу"
        icon="pi pi-arrow-left"
        outlined
        @click="openCatalog"
      />
    </div>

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

    <div class="my-library-page__tabs" role="tablist">
      <button
        type="button"
        role="tab"
        class="my-library-page__tab"
        :class="{ 'my-library-page__tab--active': activeTab === 'books' }"
        :aria-selected="activeTab === 'books'"
        @click="activeTab = 'books'"
      >
        <i class="pi pi-book" aria-hidden="true" />
        <span>Книги</span>
        <span class="my-library-page__tab-count">{{ totalBooks }}</span>
      </button>

      <button
        type="button"
        role="tab"
        class="my-library-page__tab"
        :class="{ 'my-library-page__tab--active': activeTab === 'notes' }"
        :aria-selected="activeTab === 'notes'"
        @click="activeTab = 'notes'"
      >
        <i class="pi pi-file-edit" aria-hidden="true" />
        <span>Мої нотатки</span>
        <span class="my-library-page__tab-count">{{ notes.length }}</span>
      </button>
    </div>

    <template v-if="activeTab === 'books'">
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
            @select="openBookDetails($event, 'books')"
          >
            <template #overlay>
              <FavoriteToggle :book="book" />
            </template>

            <template #actions>
              <div class="my-library-page__card-actions">
                <div
                  v-if="getNotesCount(book.id) > 0 || book.userRating"
                  class="my-library-page__card-meta"
                >
                  <span
                    v-if="getNotesCount(book.id) > 0"
                    class="my-library-page__badge"
                    title="Кількість нотаток до книги"
                  >
                    <i class="pi pi-file-edit" aria-hidden="true" />
                    {{ getNotesCount(book.id) }}
                  </span>

                  <span
                    v-if="book.userRating"
                    class="my-library-page__badge my-library-page__badge--rating"
                    title="Моя оцінка"
                  >
                    <i class="pi pi-star-fill" aria-hidden="true" />
                    {{ book.userRating }}/5
                  </span>
                </div>

                <ReadingStatus :book="book" />
                <AppButton
                  label="Детальніше"
                  icon="pi pi-arrow-right"
                  size="small"
                  outlined
                  class="my-library-page__details-btn"
                  @click="openBookDetails(book.id, 'books')"
                />
              </div>
            </template>
          </BookCard>
        </TransitionGroup>
      </AppStateBox>

      <div v-if="isLibraryEmpty" class="my-library-page__cta">
        <AppButton label="Перейти до каталогу" icon="pi pi-search" @click="openCatalog" />
      </div>
    </template>

    <div v-else class="my-library-page__notes">
      <AppStateBox
        :empty="!allNotesWithBooks.length"
        empty-title="Нотаток ще немає"
        empty-description="Додайте свою першу нотатку на сторінці будь-якої книги"
      >
        <div class="my-library-page__notes-list">
          <article
            v-for="note in allNotesWithBooks"
            :key="note.id"
            class="my-library-page__note-card"
          >
            <div class="my-library-page__note-header">
              <h3 class="my-library-page__note-title">{{ note.title }}</h3>
              <span v-if="note.page" class="my-library-page__note-page">
                с. {{ note.page }}
              </span>
            </div>

            <p class="my-library-page__note-text">{{ note.text }}</p>

            <div class="my-library-page__note-footer">
              <span class="my-library-page__note-date">
                {{ formatDate(note.updatedAt) }}
              </span>

              <AppButton
                :label="note.bookTitle"
                icon="pi pi-arrow-right"
                size="small"
                text
                @click="openBookDetails(note.bookId, 'notes')"
              />
            </div>
          </article>
        </div>
      </AppStateBox>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.my-library-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  &__back {
    display: flex;
    align-items: center;
  }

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

  &__tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    border-bottom: 1px solid var(--border-color);
    padding-bottom: 0.5rem;
  }

  &__tab {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.55rem 1rem;
    border: none;
    border-radius: 8px;
    background: transparent;
    color: var(--text-secondary);
    font-size: 0.95rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease;

    &:hover {
      background-color: var(--accent-soft);
      color: var(--text-primary);
    }

    &--active {
      background-color: var(--accent-soft);
      color: var(--accent-color);
    }
  }

  &__tab-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 1.4rem;
    height: 1.4rem;
    padding: 0 0.4rem;
    border-radius: 999px;
    background-color: var(--bg-secondary);
    color: var(--text-secondary);
    font-size: 0.78rem;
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

  &__card-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  &__badge {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.2rem 0.55rem;
    border-radius: 999px;
    background-color: var(--bg-secondary);
    color: var(--text-secondary);
    font-size: 0.8rem;
    font-weight: 600;

    &--rating {
      background-color: var(--accent-soft);
      color: var(--accent-color);
    }
  }

  &__details-btn {
    width: 100%;
  }

  &__cta {
    display: flex;
    justify-content: center;
  }

  &__notes-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  &__note-card {
    padding: 1.1rem 1.25rem;
    border: 1px solid var(--border-color);
    border-radius: 12px;
    background-color: var(--bg-card);
  }

  &__note-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    margin-bottom: 0.5rem;
  }

  &__note-title {
    margin: 0;
    font-size: 1.05rem;
    color: var(--text-primary);
  }

  &__note-page {
    font-size: 0.85rem;
    color: var(--text-secondary);
    white-space: nowrap;
  }

  &__note-text {
    margin: 0 0 0.85rem;
    color: var(--text-primary);
    line-height: 1.55;
    white-space: pre-line;
  }

  &__note-footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    border-top: 1px solid var(--border-color);
    padding-top: 0.65rem;
  }

  &__note-date {
    font-size: 0.82rem;
    color: var(--text-secondary);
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