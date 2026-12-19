import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { BookNote, BookNoteInput } from './types'

export const useNoteStore = defineStore(
    'notes',
    () => {
        const notes = ref<BookNote[]>([])

        function getByBook(bookId: string): BookNote[] {
            return notes.value
                .filter((note) => note.bookId === bookId)
                .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        }

        function addNote(input: BookNoteInput): BookNote {
            const now = new Date().toISOString()
            const note: BookNote = {
                ...input,
                id: crypto.randomUUID(),
                createdAt: now,
                updatedAt: now,
            }

            notes.value.push(note)
            return note
        }

        function updateNote(noteId: string, input: Omit<BookNoteInput, 'bookId'>) {
            const note = notes.value.find((item) => item.id === noteId)
            if (!note) return

            Object.assign(note, input, { updatedAt: new Date().toISOString() })
        }

        function removeNote(noteId: string) {
            notes.value = notes.value.filter((note) => note.id !== noteId)
        }

        return {
            notes,
            getByBook,
            addNote,
            updateNote,
            removeNote,
        }
    },
    {
        persist: true,
    },
)