
<script setup lang="ts">
import { useRouter } from 'vue-router'
import { AppButton, AppCard } from '@/shared/ui'

const router = useRouter()

const book = {
  title: 'The Hobbit',
  author: 'J. R. R. Tolkien',
  description: 'Історія про пригоди гобіта Більбо Беггінса.',
  authorBio: 'Англійський письменник, поет та філолог.',
}

function goToCatalog() {
  router.push({ name: 'catalog' })
}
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

    <AppCard>
      <div class="book-details-page__content">
        <div class="book-details-page__cover">
          <div class="book-details-page__cover-placeholder">
            <i class="pi pi-book" aria-hidden="true" />
            <span>Обкладинка книги</span>
          </div>
        </div>

        <div class="book-details-page__info">
          <h1 class="book-details-page__title">
            {{ book.title }}
          </h1>

          <p class="book-details-page__author">
            {{ book.author }}
          </p>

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

      <section class="book-details-page__author-info">
        <h2 class="book-details-page__section-title">
          Про автора
        </h2>

        <p class="book-details-page__description">
          {{ book.authorBio }}
        </p>
      </section>
    </AppCard>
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
    flex: 0 0 220px;
  }

  &__cover-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    min-height: 320px;
    background-color: var(--bg-secondary);
    color: var(--text-secondary);
    border-radius: 12px;
  }

  &__info {
    flex: 1;
    min-width: 0;
  }

  &__title {
    margin: 0 0 0.5rem;
    font-size: 2rem;
    color: var(--text-primary);
  }

  &__author {
    margin: 0 0 1.5rem;
    color: var(--text-secondary);
  }

  &__section-title {
    margin: 0 0 0.75rem;
    font-size: 1.25rem;
    color: var(--text-primary);
  }

  &__description {
    margin: 0;
    line-height: 1.7;
    color: var(--text-secondary);
  }

  &__author-info {
    margin-top: 2rem;
    padding-top: 1.5rem;
    border-top: 1px solid var(--border-color);
  }

  @media (max-width: 640px) {
    &__content {
      flex-direction: column;
    }

    &__cover {
      flex: auto;
      width: 100%;
      max-width: 220px;
      align-self: center;
    }

    &__title {
      font-size: 1.5rem;
    }
  }
}
</style>
