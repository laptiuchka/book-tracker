<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Rating from 'primevue/rating'
import Textarea from 'primevue/textarea'
import { bookRepository, type BookDetails } from '@/entities/book'
import { authorRepository, type Author } from '@/entities/author'
import { useLibraryStore } from '@/entities/library'
import { ReadingStatus } from '@/features/reading-status'
import { BookNotes } from '@/features/manage-book-notes'
import { AppButton, AppCard, AppStateBox } from '@/shared/ui'
import BookCover from './BookCover.vue'

const route = useRoute()
const router = useRouter()
const libraryStore = useLibraryStore()

const book = ref<BookDetails | null>(null)
const authors = ref<Author[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const authorsError = ref(false)

const reviewRating = ref<number | undefined>(undefined)
const reviewText = ref('')
const reviewSaved = ref(false)

let requestId = 0

const libraryBook = computed(() =>
  book.value ? libraryStore.getBook(book.value.id) : undefined,
)

const isCompleted = computed(() => libraryBook.value?.status === 'completed')

function syncReviewFromStore() {
  reviewRating.value = libraryBook.value?.userRating
  reviewText.value = libraryBook.value?.userReview ?? ''
  reviewSaved.value = false
}

function saveReview() {
  if (!book.value) return

  libraryStore.setReview(book.value.id, {
    userRating: reviewRating.value,
    userReview: reviewText.value,
  })
  reviewSaved.value = true
}

function clearReview() {
  if (!book.value) return

  reviewRating.value = undefined
  reviewText.value = ''
  libraryStore.setReview(book.value.id, {
    userRating: undefined,
    userReview: undefined,
  })
  reviewSaved.value = false
}

async function loadBook() {
  const currentRequest = ++requestId
  const id = String(route.params.id || '')

  loading.value = true
  error.value = null
  authorsError.value = false
  book.value = null
  authors.value = []

  try {
    if (!/^OL\d+W$/.test(id)) {
      throw new Error('Некоректний ідентифікатор книги.')
    }

    const details = await bookRepository.getById(id)

    const results = await Promise.allSettled(
      details.authorIds.map((authorId) =>
        authorRepository.getById(authorId),
      ),
    )

    if (currentRequest !== requestId) return

    authors.value = results
      .filter(
        (result): result is PromiseFulfilledResult<Author> =>
          result.status === 'fulfilled',
      )
      .map((result) => result.value)

    authorsError.value = results.some(
      (result) => result.status === 'rejected',
    )

    book.value = {
      ...details,
      authors: authors.value.map((author) => author.name),
    }

    syncReviewFromStore()
  } catch (err) {
    if (currentRequest !== requestId) return

    error.value =
      err instanceof Error
        ? err.message
        : 'Не вдалося завантажити інформацію про книгу.'
  } finally {
    if (currentRequest === requestId) {
      loading.value = false
    }
  }
}

function handleAuthorPhotoError(event: Event) {
  const image = event.currentTarget

  if (image instanceof HTMLImageElement) {
    image.style.display = 'none'
  }
}

function goToCatalog() {
  router.push({ name: 'catalog' })
}

watch(() => route.params.id, loadBook, { immediate: true })
watch(
  () => [libraryBook.value?.userRating, libraryBook.value?.userReview],
  syncReviewFromStore,
)
</script>

<template>
  <section class="book-details-page">
    <header class="book-details-page__header">
      <AppButton
        label="Назад до каталогу"
        icon="pi pi-arrow-left"
        outlined
        @click="goToCatalog"
      />
    </header>

    <AppStateBox
      :loading="loading"
      :error="error"
      :empty="!book"
      empty-title="Книгу не знайдено"
      empty-description="Інформація про цю книгу відсутня."
      @retry="loadBook"
    >
      <AppCard v-if="book">
        <div class="book-details-page__content">
          <div class="book-details-page__cover">
            <BookCover
              :src="book.coverUrl"
              :title="book.title"
            />
          </div>

          <div class="book-details-page__info">
            <h1 class="book-details-page__title">
              {{ book.title }}
            </h1>

            <p class="book-details-page__author">
              {{ book.authors.join(', ') || 'Невідомий автор' }}
            </p>

            <p v-if="book.publishYear" class="book-details-page__publish-year">
              Рік публікації: {{ book.publishYear }}
            </p>

            <div class="book-details-page__reading-status">
              <ReadingStatus :book="book" />
            </div>

            <div
              v-if="book.subjects.length"
              class="book-details-page__subjects"
            >
              <span
                v-for="subject in book.subjects"
                :key="subject"
                class="book-details-page__subject"
              >
                {{ subject }}
              </span>
            </div>

            <section class="book-details-page__section">
              <h2 class="book-details-page__section-title">
                Опис книги
              </h2>

              <p class="book-details-page__description">
                {{ book.description }}
              </p>
            </section>
          </div>
        </div>

        <section
          v-if="isCompleted"
          class="book-details-page__review"
        >
          <div class="book-details-page__review-header">
            <h2 class="book-details-page__section-title">
              Мій відгук
            </h2>
            <span class="book-details-page__review-hint">необов'язково</span>
          </div>

          <div class="book-details-page__review-field">
            <span class="book-details-page__review-label">Оцінка</span>
            <Rating v-model="reviewRating" :stars="5" @update:model-value="reviewSaved = false" />
          </div>

          <div class="book-details-page__review-field">
            <label
              for="book-user-review"
              class="book-details-page__review-label"
            >
              Враження про книгу
            </label>
            <Textarea
              id="book-user-review"
              v-model="reviewText"
              rows="3"
              auto-resize
              placeholder="Поділіться враженнями від прочитаної книги..."
              class="book-details-page__review-textarea"
              @input="reviewSaved = false"
            />
          </div>

          <div class="book-details-page__review-actions">
            <AppButton
              label="Зберегти відгук"
              icon="pi pi-check"
              size="small"
              @click="saveReview"
            />
            <AppButton
              v-if="reviewRating || reviewText"
              label="Очистити"
              icon="pi pi-times"
              size="small"
              severity="secondary"
              outlined
              @click="clearReview"
            />
            <span v-if="reviewSaved" class="book-details-page__review-saved">
              Відгук збережено
            </span>
          </div>
        </section>

        <section class="book-details-page__notes">
          <BookNotes :book-id="book.id" />
        </section>

        <section class="book-details-page__author-info">
          <h2 class="book-details-page__section-title">
            {{ book.authorIds.length > 1 ? 'Про авторів' : 'Про автора' }}
          </h2>

          <article
            v-for="author in authors"
            :key="author.id"
            class="book-details-page__author-card"
          >
            <img
              class="book-details-page__author-photo"
              :src="author.photoUrl"
              :alt="author.name"
              loading="lazy"
              @error="handleAuthorPhotoError"
            >

            <div class="book-details-page__author-content">
              <h3 class="book-details-page__author-name">
                {{ author.name }}
              </h3>

              <p
                v-if="author.birthDate"
                class="book-details-page__birth-date"
              >
                Дата народження: {{ author.birthDate }}
              </p>

              <p class="book-details-page__description">
                {{ author.bio }}
              </p>
            </div>
          </article>

          <p
            v-if="authorsError"
            class="book-details-page__description"
          >
            Не вдалося завантажити інформацію про всіх авторів.
          </p>

          <p
            v-else-if="!authors.length"
            class="book-details-page__description"
          >
            Інформація про авторів відсутня.
          </p>
        </section>
      </AppCard>
    </AppStateBox>
  </section>
</template>

<style lang="scss" scoped>
.book-details-page {
  &__header {
    margin-bottom: 1.5rem;
  }

  &__content {
    display: flex;
    align-items: flex-start;
    gap: 2rem;
  }

  &__cover {
    flex: 0 0 240px;
  }

  &__info {
    flex: 1;
    min-width: 0;
  }

  &__title {
    margin: 0 0 0.5rem;
    font-size: 2rem;
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }

  &__author {
    margin: 0 0 1.5rem;
    color: var(--text-secondary);
  }

  &__publish-year {
    margin: 0 0 1.5rem;
    font-size: 0.875rem;
    color: var(--text-secondary);
  }

  &__reading-status {
    margin-bottom: 1.5rem;
  }

  &__subjects {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-bottom: 1.5rem;
  }

  &__subject {
    padding: 0.35rem 0.75rem;
    border-radius: 6px;
    background-color: var(--bg-secondary);
    color: var(--text-secondary);
    font-size: 0.8rem;
  }

  &__section-title {
    margin: 0 0 0.75rem;
    font-size: 1.25rem;
    color: var(--text-primary);
  }

  &__description {
    margin: 0;
    line-height: 1.7;
    white-space: pre-line;
    overflow-wrap: anywhere;
    color: var(--text-secondary);
  }

  &__review {
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--border-color);
  }

  &__review-header {
    display: flex;
    align-items: baseline;
    gap: 0.65rem;
    margin-bottom: 0.75rem;
  }

  &__review-hint {
    font-size: 0.82rem;
    color: var(--text-secondary);
  }

  &__review-field {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    margin-bottom: 1rem;
  }

  &__review-label {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  &__review-textarea {
    width: 100%;
    max-width: 640px;
  }

  &__review-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  &__review-saved {
    font-size: 0.85rem;
    font-weight: 600;
    color: var(--accent-color);
  }

  &__notes {
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--border-color);
  }

  &__author-info {
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--border-color);
  }

  &__author-card {
    display: flex;
    align-items: flex-start;
    gap: 1.25rem;
    margin-bottom: 1.5rem;
  }

  &__author-photo {
    width: 100px;
    height: 120px;
    flex-shrink: 0;
    object-fit: cover;
    border-radius: 8px;
    background-color: var(--bg-secondary);
  }

  &__author-content {
    flex: 1;
    min-width: 0;
  }

  &__author-name {
    margin: 0 0 0.5rem;
    color: var(--text-primary);
  }

  &__birth-date {
    margin: 0 0 0.75rem;
    font-size: 0.875rem;
    color: var(--text-secondary);
  }

  @media (max-width: 640px) {
    &__content {
      flex-direction: column;
    }

    &__cover {
      flex: auto;
      width: 100%;
      max-width: 240px;
      align-self: center;
    }

    &__title {
      font-size: 1.5rem;
    }

    &__author-card {
      flex-direction: column;
    }
  }
}
</style>