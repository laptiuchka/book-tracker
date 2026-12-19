<script setup lang="ts">
import { AppCard } from '@/shared/ui'
import type { Book } from '../model/types'

defineProps<{
  book: Book
}>()

defineEmits<{
  select: [bookId: string]
}>()
</script>

<template>
  <AppCard hoverable class="book-card">
    <template #media>
      <div class="book-card__cover-wrapper" @click="$emit('select', book.id)">
        <img
            :src="book.coverUrl"
            :alt="book.title"
            class="book-card__cover"
            loading="lazy"
        >
        <div v-if="$slots.overlay" class="book-card__overlay">
          <slot name="overlay" :book="book" />
        </div>
      </div>
    </template>

    <template #header>
      <h3 class="book-card__title" :title="book.title" @click="$emit('select', book.id)">
        {{ book.title }}
      </h3>
      <p class="book-card__author">
        {{ book.authors.join(', ') }}
      </p>
    </template>

    <div class="book-card__meta">
      <span v-if="book.publishYear" class="book-card__year">
        <i class="pi pi-calendar" /> {{ book.publishYear }} р.
      </span>
    </div>

    <template v-if="$slots.actions" #footer>
      <div class="book-card__actions">
        <slot name="actions" :book="book" />
      </div>
    </template>
  </AppCard>
</template>

<style lang="scss" scoped>
.book-card {
  height: 100%;

  &__cover-wrapper {
    position: relative;
    width: 100%;
    height: 240px;
    overflow: hidden;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: var(--bg-secondary);
  }

  &__overlay {
    position: absolute;
    top: 0.6rem;
    right: 0.6rem;
    z-index: 1;
  }

  &__cover {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;

    &:hover {
      transform: scale(1.04);
    }
  }

  &__title {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 700;
    color: var(--text-primary);
    cursor: pointer;
    display: -webkit-box;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    &:hover {
      color: var(--accent-color);
    }
  }

  &__author {
    margin: 0.35rem 0 0;
    font-size: 0.875rem;
    color: var(--text-secondary);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.8rem;
    color: var(--text-secondary);
  }

  &__year {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }

  &__actions {
    width: 100%;
    display: flex;
    gap: 0.5rem;
  }
}
</style>