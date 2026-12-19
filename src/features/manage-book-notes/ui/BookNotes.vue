<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '@/entities/auth'
import { useNoteStore, type BookNote } from '@/entities/note'
import { useConfirmRemoval } from '@/shared/lib'
import { AppButton } from '@/shared/ui'
import type { NoteFormResult, NoteFormValues } from '../model/noteSchema'
import BookNoteForm from './BookNoteForm.vue'

const props = defineProps<{
  bookId: string
}>()

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const noteStore = useNoteStore()
const toast = useToast()
const { confirmRemoval } = useConfirmRemoval()

const isCreating = ref(false)
const editingNoteId = ref<string | null>(null)

const notes = computed(() => noteStore.getByBook(props.bookId))

function toFormValues(note: BookNote): NoteFormValues {
  return {
    title: note.title,
    text: note.text,
    page: note.page ? String(note.page) : '',
  }
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('uk-UA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function requireAuth(): boolean {
  if (authStore.isAuthenticated) return true

  toast.add({
    severity: 'warn',
    summary: 'Потрібен вхід',
    detail: 'Увійдіть, щоб залишати та редагувати нотатки.',
    life: 3000,
  })
  return false
}

function goToLogin() {
  router.push({ name: 'login', query: { redirect: route.fullPath } })
}

function startCreating() {
  if (!requireAuth()) return
  editingNoteId.value = null
  isCreating.value = true
}

function startEditing(noteId: string) {
  if (!requireAuth()) return
  isCreating.value = false
  editingNoteId.value = noteId
}

function handleCreate(values: NoteFormResult) {
  if (!requireAuth()) return
  noteStore.addNote({ bookId: props.bookId, ...values })
  isCreating.value = false
  toast.add({ severity: 'success', summary: 'Нотатку додано', life: 2500 })
}

function handleUpdate(noteId: string, values: NoteFormResult) {
  if (!requireAuth()) return
  noteStore.updateNote(noteId, values)
  editingNoteId.value = null
  toast.add({ severity: 'success', summary: 'Нотатку оновлено', life: 2500 })
}

function handleRemove(note: BookNote) {
  if (!requireAuth()) return

  confirmRemoval({
    header: 'Видалити нотатку?',
    message: `Нотатку «${note.title}» буде видалено назавжди.`,
    onAccept: () => {
      noteStore.removeNote(note.id)
      if (editingNoteId.value === note.id) {
        editingNoteId.value = null
      }
      toast.add({ severity: 'info', summary: 'Нотатку видалено', life: 2500 })
    },
  })
}
</script>

<template>
  <section class="book-notes">
    <header class="book-notes__header">
      <h2 class="book-notes__title">
        Мої нотатки
        <span v-if="notes.length" class="book-notes__count">{{ notes.length }}</span>
      </h2>
      <AppButton
          v-if="authStore.isAuthenticated && !isCreating"
          label="Додати нотатку"
          icon="pi pi-plus"
          size="small"
          @click="startCreating"
      />
    </header>

    <div v-if="!authStore.isAuthenticated" class="book-notes__guest">
      <p class="book-notes__guest-text">
        <i class="pi pi-lock" /> Увійдіть, щоб залишати та редагувати нотатки.
      </p>
      <AppButton
          label="Увійти"
          icon="pi pi-sign-in"
          size="small"
          outlined
          @click="goToLogin"
      />
    </div>

    <div v-if="authStore.isAuthenticated && isCreating" class="book-notes__form">
      <BookNoteForm
          id-prefix="note-new"
          submit-label="Додати"
          @submit="handleCreate"
          @cancel="isCreating = false"
      />
    </div>

    <p v-if="!notes.length && !isCreating" class="book-notes__empty">
      Нотаток до цієї книги ще немає. Запишіть цитату чи враження від прочитаного.
    </p>

    <TransitionGroup name="book-notes-list" tag="ul" class="book-notes__list">
      <li v-for="note in notes" :key="note.id" class="book-notes__item">
        <BookNoteForm
            v-if="authStore.isAuthenticated && editingNoteId === note.id"
            :id-prefix="`note-${note.id}`"
            :initial-values="toFormValues(note)"
            submit-label="Зберегти зміни"
            @submit="handleUpdate(note.id, $event)"
            @cancel="editingNoteId = null"
        />

        <template v-else>
          <div class="book-notes__item-header">
            <h3 class="book-notes__item-title">{{ note.title }}</h3>
            <span v-if="note.page" class="book-notes__page">с. {{ note.page }}</span>
          </div>
          <p class="book-notes__text">{{ note.text }}</p>
          <footer class="book-notes__item-footer">
            <span class="book-notes__date">{{ formatDate(note.updatedAt) }}</span>
            <div v-if="authStore.isAuthenticated" class="book-notes__actions">
              <AppButton
                  icon="pi pi-pencil"
                  label="Редагувати"
                  size="small"
                  text
                  @click="startEditing(note.id)"
              />
              <AppButton
                  icon="pi pi-trash"
                  label="Видалити"
                  size="small"
                  severity="danger"
                  text
                  @click="handleRemove(note)"
              />
            </div>
          </footer>
        </template>
      </li>
    </TransitionGroup>
  </section>
</template>

<style lang="scss" scoped>
.book-notes {
  display: flex;
  flex-direction: column;
  gap: 1rem;

  &__header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
  }

  &__title {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    font-size: 1.25rem;
    color: var(--text-primary);
  }

  &__count {
    min-width: 1.5rem;
    padding: 0.1rem 0.45rem;
    border-radius: 999px;
    background-color: var(--bg-secondary);
    color: var(--text-secondary);
    font-size: 0.8rem;
    text-align: center;
  }

  &__form,
  &__item {
    padding: 1rem;
    border: 1px solid var(--border-color);
    border-radius: 10px;
    background-color: var(--bg-primary);
  }

  &__guest {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.85rem 1rem;
    border: 1px dashed var(--border-color);
    border-radius: 10px;
    background-color: var(--bg-secondary);
  }

  &__guest-text {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    margin: 0;
    color: var(--text-secondary);
  }

  &__empty {
    margin: 0;
    color: var(--text-secondary);
  }

  &__list {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  &__item-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
  }

  &__item-title {
    margin: 0;
    font-size: 1rem;
    color: var(--text-primary);
    overflow-wrap: anywhere;
  }

  &__page {
    flex-shrink: 0;
    font-size: 0.8rem;
    color: var(--text-secondary);
  }

  &__text {
    margin: 0.5rem 0 0;
    line-height: 1.6;
    white-space: pre-line;
    overflow-wrap: anywhere;
    color: var(--text-secondary);
  }

  &__item-footer {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    margin-top: 0.75rem;
  }

  &__date {
    font-size: 0.8rem;
    color: var(--text-secondary);
  }

  &__actions {
    display: flex;
    gap: 0.25rem;
  }
}

.book-notes-list-enter-active,
.book-notes-list-leave-active {
  transition: all 0.25s ease;
}

.book-notes-list-enter-from,
.book-notes-list-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>