<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '@/entities/auth'
import type { Book } from '@/entities/book'
import { useLibraryStore } from '@/entities/library'
import { useConfirmRemoval } from '@/shared/lib'

const props = defineProps<{
  book: Book
}>()

const route = useRoute()
const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()
const libraryStore = useLibraryStore()
const { confirmRemoval } = useConfirmRemoval()

const isFavorite = computed(
  () => authStore.isAuthenticated && Boolean(libraryStore.getBook(props.book.id)),
)

const label = computed(() =>
  isFavorite.value ? 'Прибрати з бібліотеки' : 'Додати до бібліотеки',
)

function toggleFavorite() {
  if (!authStore.isAuthenticated) {
    toast.add({
      severity: 'warn',
      summary: 'Потрібен вхід',
      detail: 'Увійдіть, щоб додавати книги в обране.',
      life: 3000,
    })
    router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }

  if (isFavorite.value) {
    confirmRemoval({
      header: 'Прибрати з бібліотеки?',
      message: `Книгу «${props.book.title}» буде видалено з вашої бібліотеки разом зі статусом читання, оцінкою та відгуком.`,
      acceptLabel: 'Прибрати',
      onAccept: () => {
        libraryStore.removeBook(props.book.id)
        toast.add({ severity: 'info', summary: 'Книгу прибрано з бібліотеки', life: 2500 })
      },
    })
    return
  }

  libraryStore.setStatus(props.book, 'want-to-read')
  toast.add({
    severity: 'success',
    summary: 'Додано до бібліотеки',
    detail: 'Статус: «Хочу прочитати»',
    life: 2500,
  })
}
</script>

<template>
  <button
    type="button"
    class="favorite-toggle"
    :class="{ 'favorite-toggle--active': isFavorite }"
    :aria-pressed="isFavorite"
    :aria-label="label"
    :title="label"
    @click.stop="toggleFavorite"
  >
    <i :class="isFavorite ? 'pi pi-heart-fill' : 'pi pi-heart'" aria-hidden="true" />
  </button>
</template>

<style lang="scss" scoped>
.favorite-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.4rem;
  height: 2.4rem;
  border: 1px solid var(--border-color);
  border-radius: 50%;
  background-color: var(--bg-card);
  color: var(--text-secondary);
  font-size: 1.05rem;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.14);
  transition: transform 0.15s ease, color 0.2s ease, background-color 0.2s ease, border-color 0.2s ease;

  &:hover {
    color: var(--accent-color);
    border-color: var(--accent-color);
    transform: scale(1.08);
  }

  &:active {
    transform: scale(0.95);
  }

  &:focus-visible {
    outline: 2px solid var(--accent-color);
    outline-offset: 2px;
  }

  &--active {
    background-color: var(--accent-color);
    border-color: var(--accent-color);
    color: var(--p-primary-contrast-color);

    &:hover {
      color: var(--p-primary-contrast-color);
      opacity: 0.92;
    }
  }
}
</style>