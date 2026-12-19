import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useAuthStore } from '@/entities/auth'
import type { BookNote, BookNoteInput } from './types'

export const useNoteStore = defineStore(
  'notes',
  () => {
    const authStore = useAuthStore()
    const notesByUser = ref<Record<string, BookNote[]>>({})

    const currentUserKey = computed(() => authStore.user?.id ?? null)

    const notes = computed<BookNote[]>(() => {
      if (!currentUserKey.value) return []
      return notesByUser.value[currentUserKey.value] ?? []
    })

    function ensureUserBucket(): BookNote[] | null {
      const key = currentUserKey.value
      if (!key) return null

      if (!notesByUser.value[key]) {
        notesByUser.value[key] = []
      }

      return notesByUser.value[key]
    }

    function getByBook(bookId: string): BookNote[] {
      return notes.value
        .filter((note) => note.bookId === bookId)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    }

    function addNote(input: BookNoteInput): BookNote {
      const userNotes = ensureUserBucket()
      const now = new Date().toISOString()
      const note: BookNote = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      }

      if (userNotes) {
        userNotes.push(note)
      }

      return note
    }

    function updateNote(noteId: string, input: Omit<BookNoteInput, 'bookId'>) {
      const userNotes = ensureUserBucket()
      if (!userNotes) return

      const note = userNotes.find((item) => item.id === noteId)
      if (!note) return

      Object.assign(note, input, { updatedAt: new Date().toISOString() })
    }

    function removeNote(noteId: string) {
      const key = currentUserKey.value
      if (!key || !notesByUser.value[key]) return

      notesByUser.value[key] = notesByUser.value[key].filter(
        (note) => note.id !== noteId,
      )
    }

    return {
      notesByUser,
      notes,
      getByBook,
      addNote,
      updateNote,
      removeNote,
    }
  },
  {
    persist: {
      pick: ['notesByUser'],
    },
  },
)