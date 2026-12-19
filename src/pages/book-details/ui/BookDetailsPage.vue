
<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { bookRepository, type BookDetails } from '@/entities/book'
import { authorRepository, type Author } from '@/entities/author'
import { ReadingStatus } from '@/features/reading-status'
import { BookNotes } from '@/features/manage-book-notes'
import { AppButton, AppCard, AppStateBox } from '@/shared/ui'
import BookCover from './BookCover.vue'

const route = useRoute()
const router = useRouter()

const book = ref<BookDetails | null>(null)
const authors = ref<Author[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
const authorsError = ref(false)

let requestId = 0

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
