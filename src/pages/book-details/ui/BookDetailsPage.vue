<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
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
const confirm = useConfirm()
const toast = useToast()
const libraryStore = useLibraryStore()

const book = ref<BookDetails | null>(null)
const authors = ref<Author[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const authorsError = ref(false)

const reviewRating = ref<number | undefined>(undefined)
const reviewText = ref('')
const isEditingReview = ref(false)

let requestId = 0

const isFromNotes = computed(() => route.query.from === 'notes')
const isFromLibrary = computed(
  () => route.query.from === 'library' || isFromNotes.value,
)

const backLabel = computed(() => {
  if (isFromNotes.value) return 'Назад до нотаток'
  if (isFromLibrary.value) return 'Назад до бібліотеки'
  return 'Назад до каталогу'
})

const libraryBook = computed(() =>
  book.value ? libraryStore.getBook(book.value.id) : undefined,
)

const isCompleted = computed(() => libraryBook.value?.status === 'completed')

const hasSavedReview = computed(() =>
  Boolean(libraryBook.value?.userRating || libraryBook.value?.userReview),
)

function syncReviewFromStore() {
  reviewRating.value = libraryBook.value?.userRating
  reviewText.value = libraryBook.value?.userReview ?? ''
  isEditingReview.value = !hasSavedReview.value
}

function startEditingReview() {
  reviewRating.value = libraryBook.value?.userRating
  reviewText.value = libraryBook.value?.userReview ?? ''
  isEditingReview.value = true
}

function cancelEditingReview() {
  reviewRating.value = libraryBook.value?.userRating
  reviewText.value = libraryBook.value?.userReview ?? ''
  isEditingReview.value = false
}

function saveReview() {
  if (!book.value) return

  libraryStore.setReview(book.value.id, {
    userRating: reviewRating.value,
    userReview: reviewText.value,
  })
  isEditingReview.value = false

  toast.add({
    severity: 'success',
    summary: 'Відгук збережено',
    life: 2500,
  })
}

function removeReview() {
  if (!book.value) return

  reviewRating.value = undefined
  reviewText.value = ''
  libraryStore.setReview(book.value.id, {
    userRating: undefined,
    userReview: undefined,
  })
  isEditingReview.value = true

  toast.add({
    severity: 'warn',
    summary: 'Відгук видалено',
    life: 2500,
  })
}

function confirmRemoveReview() {
  confirm.require({
    message: 'Ви впевнені, що хочете видалити свій відгук і оцінку?',
    header: 'Видалення відгуку',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: {
      label: 'Скасувати',
      severity: 'secondary',
      outlined: true,
    },
    acceptProps: {
      label: 'Видалити',
      severity: 'danger',
    },
    accept: removeReview,
  })
}

function clearDraftReview() {
  reviewRating.value = undefined
  reviewText.value = ''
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

function goBack() {
  if (isFromNotes.value) {
    router.push({ name: 'my-library', query: { tab: 'notes' } })
    return
  }

  if (isFromLibrary.value) {
    router.push({ name: 'my-library' })
    return
  }

  if (window.history.state?.back) {
    router.back()
    return
  }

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
        :label="backLabel"
        icon="pi pi-arrow-left"
        outlined
        @click="goBack"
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
              <template v-if="authors.length">
                <template v-for="(author, index) in authors" :key="author.id">
                  <span v-if="index > 0">, </span>
                  <a
                    v-if="author.wikipediaUrl"
                    :href="author.wikipediaUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="book-details-page__author-link"
                    title="Відкрити у Wikipedia (нова вкладка)"
                  >
                    {{ author.name }}
                    <i class="pi pi-external-link" aria-hidden="true" />
                  </a>
                  <span v-else>{{ author.name }}</span>
                </template>
              </template>
              <template v-else>
                Невідомий автор
              </template>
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
              <RouterLink
                v-for="subject in book.subjects"
                :key="subject"
                :to="{ name: 'catalog', query: { subject } }"
                class="book-details-page__subject"
              >
                {{ subject }}
              </RouterLink>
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

          <div
            v-if="hasSavedReview && !isEditingReview"
            class="book-details-page__review-view"
          >
            <div
              v-if="libraryBook?.userRating"
              class="book-details-page__review-field"
            >
              <span class="book-details-page__review-label">Оцінка</span>
              <Rating
                :model-value="libraryBook.userRating"
                :stars="5"
                readonly
              />
            </div>

            <p
              v-if="libraryBook?.userReview"
              class="book-details-page__review-text"
            >
              {{ libraryBook.userReview }}
            </p>

            <div class="book-details-page__review-actions">
              <AppButton
                label="Редагувати відгук"
                icon="pi pi-pencil"
                size="small"
                outlined
                @click="startEditingReview"
              />
              <AppButton
                label="Видалити"
                icon="pi pi-trash"
                size="small"
                severity="danger"
                text
                @click="confirmRemoveReview"
              />
            </div>
          </div>

          <div v-else class="book-details-page__review-form">
            <div class="book-details-page__review-field">
              <span class="book-details-page__review-label">Оцінка</span>
              <Rating v-model="reviewRating" :stars="5" />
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
                v-if="hasSavedReview"
                label="Скасувати"
                size="small"
                severity="secondary"
                text
                @click="cancelEditingReview"
              />
              <AppButton
                v-else-if="reviewRating || reviewText"
                label="Очистити"
                icon="pi pi-times"
                size="small"
                severity="secondary"
                outlined
                @click="clearDraftReview"
              />
            </div>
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
                <a
                  v-if="author.wikipediaUrl"
                  :href="author.wikipediaUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="book-details-page__author-link"
                  title="Відкрити у Wikipedia (нова вкладка)"
                >
                  {{ author.name }}
                  <i class="pi pi-external-link" aria-hidden="true" />
                </a>
                <span v-else>{{ author.name }}</span>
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

  &__author-link {
    color: var(--accent-color);
    text-decoration: none;
    font-weight: 600;

    &:hover {
      text-decoration: underline;
    }

    &:focus-visible {
      outline: 2px solid var(--accent-color);
      outline-offset: 3px;
      border-radius: 2px;
    }

    .pi {
      margin-left: 0.25rem;
      font-size: 0.75rem;
    }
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
    border: 1px solid var(--border-color);
    border-radius: 6px;
    background-color: var(--bg-secondary);
    color: var(--text-secondary);
    font-size: 0.8rem;
    text-decoration: none;
    overflow-wrap: anywhere;
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease;

    &:hover {
      background-color: var(--accent-soft);
      color: var(--accent-color);
      border-color: var(--accent-color);
    }

    &:focus-visible {
      outline: 2px solid var(--accent-color);
      outline-offset: 2px;
    }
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

  &__review-view,
  &__review-form {
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  &__review-field {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  &__review-label {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  &__review-text {
    margin: 0;
    line-height: 1.6;
    white-space: pre-line;
    overflow-wrap: anywhere;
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
    gap: 0.5rem;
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