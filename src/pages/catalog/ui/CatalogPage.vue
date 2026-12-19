<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Paginator, { type PageState } from 'primevue/paginator'

import { BookCard, bookRepository, type Book } from '@/entities/book'
import { BookSearchBar, type BookSortOption } from '@/features/search-books'
import { FavoriteToggle } from '@/features/toggle-favorite'
import { useDebounce } from '@/shared/lib'
import { AppButton, AppStateBox } from '@/shared/ui'

defineOptions({
  name: 'CatalogPage',
})

const PAGE_LIMIT = 12
const MIN_QUERY_LENGTH = 3

const route = useRoute()
const router = useRouter()

function readQuery(key: string): string {
  const value = route.query[key]
  return typeof value === 'string' ? value : ''
}

const searchQuery = ref(readQuery('q'))
const subject = computed<string>({
  get: () => readQuery('subject').trim(),
  set: (value) => {
    updateFilters(searchQuery.value, sortBy.value, value.trim())
  },
})

const sortBy = computed<BookSortOption>({
  get: () => {
    const sort = readQuery('sort')

    return sort === 'new' || sort === 'old' || sort === 'rating'
        ? sort
        : ''
  },
  set: (sort) => {
    updateFilters(searchQuery.value, sort, subject.value)
  },
})

const currentPage = computed(() => {
  const page = Number(readQuery('page'))

  return Number.isInteger(page) && page > 0 ? page : 1
})

const debouncedQuery = useDebounce(searchQuery, 450)

const books = ref<Book[]>([])
const totalRecords = ref(0)
const isLoading = ref(false)
const errorMessage = ref<string | null>(null)

let requestId = 0

function updateFilters(
    search: string,
    sort: BookSortOption,
    selectedSubject: string,
    page = 1,
) {
  const query: Record<string, string> = {}

  if (search.trim()) {
    query.q = search.trim()
  }

  if (sort) {
    query.sort = sort
  }

  if (selectedSubject) {
    query.subject = selectedSubject
  }

  if (page > 1) {
    query.page = String(page)
  }

  router.replace({ name: 'catalog', query })
}

function buildSearchQuery(): string {
  const query = readQuery('q').trim()

  if (!subject.value) return query

  const escapedSubject = subject.value
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')

  const subjectQuery = `subject:"${escapedSubject}"`

  return query ? `(${query}) AND ${subjectQuery}` : subjectQuery
}

async function fetchBooks() {
  const rawQuery = readQuery('q').trim()

  if (!subject.value && rawQuery.length > 0 && rawQuery.length < MIN_QUERY_LENGTH) {
    return
  }

  const currentRequest = ++requestId
  isLoading.value = true
  errorMessage.value = null

  try {
    const result = await bookRepository.search({
      query: buildSearchQuery(),
      page: currentPage.value,
      limit: PAGE_LIMIT,
      sort: sortBy.value,
    })

    if (currentRequest !== requestId) return

    books.value = result.items
    totalRecords.value = result.total
  } catch (err) {
    if (currentRequest !== requestId) return

    errorMessage.value =
        err instanceof Error ? err.message : 'Не вдалося завантажити каталог книг.'
  } finally {
    if (currentRequest === requestId) {
      isLoading.value = false
    }
  }
}

watch(debouncedQuery, (value) => {
  if (route.name !== 'catalog' || value !== searchQuery.value) return

  const trimmed = value.trim()
  if (trimmed === readQuery('q')) return

  if (!subject.value && trimmed.length > 0 && trimmed.length < MIN_QUERY_LENGTH) {
    return
  }

  updateFilters(value, sortBy.value, subject.value)
})

watch(
    () => (route.name === 'catalog' ? route.fullPath : null),
    (path) => {
      if (!path) {
        requestId++
        isLoading.value = false
        return
      }

      searchQuery.value = readQuery('q')
      fetchBooks()
    },
    { immediate: true },
)

function handlePageChange(event: PageState) {
  updateFilters(
      searchQuery.value,
      sortBy.value,
      subject.value,
      event.page + 1,
  )

  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function handleResetFilters() {
  searchQuery.value = ''
  updateFilters('', '', '')
}

function openBookDetails(bookId: string) {
  router.push({ name: 'book-details', params: { id: bookId } })
}
</script>

<template>
  <section class="catalog-page">
    <header class="catalog-page__header">
      <div>
        <h1 class="catalog-page__title">Каталог книг</h1>
        <p class="catalog-page__subtitle">
          Знаходьте книги у базі Open Library та переглядайте детальну інформацію
        </p>
      </div>

      <span v-if="!isLoading && !errorMessage" class="catalog-page__counter">
        Знайдено: {{ totalRecords.toLocaleString() }}
      </span>
    </header>

    <BookSearchBar
        v-model:query="searchQuery"
        v-model:sort="sortBy"
        v-model:subject="subject"
        :disabled="isLoading"
        @reset="handleResetFilters"
    />

    <AppStateBox
        :loading="isLoading"
        :error="errorMessage"
        :empty="!books.length"
        empty-title="Книг за вашим запитом не знайдено"
        empty-description="Спробуйте змінити пошуковий запит або скинути фільтри"
        @retry="fetchBooks"
    >
      <TransitionGroup name="catalog-list" tag="div" class="catalog-page__grid">
        <BookCard
            v-for="book in books"
            :key="book.id"
            :book="book"
            @select="openBookDetails"
        >
          <template #overlay>
            <FavoriteToggle :book="book" />
          </template>

          <template #actions>
            <AppButton
                label="Детальніше"
                icon="pi pi-arrow-right"
                size="small"
                outlined
                class="catalog-page__details-btn"
                @click="openBookDetails(book.id)"
            />
          </template>
        </BookCard>
      </TransitionGroup>

      <div v-if="totalRecords > PAGE_LIMIT" class="catalog-page__pagination">
        <Paginator
            :rows="PAGE_LIMIT"
            :total-records="Math.min(totalRecords, 1000)"
            :first="(currentPage - 1) * PAGE_LIMIT"
            @page="handlePageChange"
        />
      </div>
    </AppStateBox>
  </section>
</template>

<style lang="scss" scoped>
.catalog-page {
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
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 1.25rem;
  }

  &__details-btn {
    width: 100%;
  }

  &__pagination {
    display: flex;
    justify-content: center;
    margin-top: 1rem;
  }
}

.catalog-list-enter-active,
.catalog-list-leave-active {
  transition: all 0.25s ease;
}

.catalog-list-enter-from,
.catalog-list-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@media (max-width: 640px) {
  .catalog-page {
    gap: 1rem;

    &__header {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.5rem;
    }

    &__title {
      font-size: 1.5rem;
    }

    &__subtitle {
      font-size: 0.875rem;
    }

    &__grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.75rem;
    }

    &__pagination {
      max-width: 100%;
    }

    &__pagination :deep(.p-paginator) {
      flex-wrap: wrap;
      padding: 0.5rem 0;
      gap: 0.25rem;
    }
  }
}

@media (max-width: 480px) {
  .catalog-page__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>