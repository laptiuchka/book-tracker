<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Paginator, { type PageState } from 'primevue/paginator'

import { BookCard, bookRepository, type Book } from '@/entities/book'
import { BookSearchBar, type BookSortOption } from '@/features/search-books'
import { useDebounce } from '@/shared/lib'
import { AppButton, AppStateBox } from '@/shared/ui'

defineOptions({
  name: 'CatalogPage',
})

const PAGE_LIMIT = 12

const route = useRoute()
const router = useRouter()

const searchQuery = ref<string>(typeof route.query.q === 'string' ? route.query.q : '')
const sortBy = ref<BookSortOption>(
  route.query.sort === 'new' || route.query.sort === 'old' || route.query.sort === 'rating'
    ? route.query.sort
    : '',
)
const currentPage = ref<number>(Math.max(1, Number(route.query.page) || 1))

const debouncedQuery = useDebounce(searchQuery, 450)

const books = ref<Book[]>([])
const totalRecords = ref<number>(0)
const isLoading = ref<boolean>(false)
const errorMessage = ref<string | null>(null)

let requestId = 0

function syncUrlQuery() {
  const query: Record<string, string> = {}

  if (debouncedQuery.value.trim()) {
    query.q = debouncedQuery.value.trim()
  }
  if (sortBy.value) {
    query.sort = sortBy.value
  }
  if (currentPage.value > 1) {
    query.page = String(currentPage.value)
  }

  router.replace({ query })
}

async function fetchBooks() {
  const currentRequest = ++requestId
  isLoading.value = true
  errorMessage.value = null

  try {
    const result = await bookRepository.search({
      query: debouncedQuery.value,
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

watch(debouncedQuery, () => {
  currentPage.value = 1
  syncUrlQuery()
  fetchBooks()
})

watch(sortBy, () => {
  currentPage.value = 1
  syncUrlQuery()
  fetchBooks()
})

function handlePageChange(event: PageState) {
  currentPage.value = event.page + 1
  syncUrlQuery()
  fetchBooks()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function handleResetFilters() {
  searchQuery.value = ''
  sortBy.value = ''
  currentPage.value = 1
}

function openBookDetails(bookId: string) {
  router.push({ name: 'book-details', params: { id: bookId } })
}

onMounted(() => {
  fetchBooks()
})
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