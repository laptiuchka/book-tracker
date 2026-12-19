import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useAuthStore } from '@/entities/auth'
import type { LibraryBook, ReadingStatus } from './types'

type LibraryBookInput = Omit<LibraryBook, 'status' | 'addedAt' | 'userRating' | 'userReview'>

export const useLibraryStore = defineStore(
  'library',
  () => {
    const authStore = useAuthStore()
    const booksByUser = ref<Record<string, LibraryBook[]>>({})

    const currentUserKey = computed(() => authStore.user?.id ?? null)

    const books = computed<LibraryBook[]>(() => {
      if (!currentUserKey.value) return []
      return booksByUser.value[currentUserKey.value] ?? []
    })

    const totalBooks = computed(() => books.value.length)

    function ensureUserBucket(): LibraryBook[] | null {
      const key = currentUserKey.value
      if (!key) return null

      if (!booksByUser.value[key]) {
        booksByUser.value[key] = []
      }

      return booksByUser.value[key]
    }

    function getBook(bookId: string) {
      return books.value.find((book) => book.id === bookId)
    }

    function getStatus(bookId: string): ReadingStatus | undefined {
      return getBook(bookId)?.status
    }

    function setStatus(book: LibraryBookInput, status: ReadingStatus) {
      const userBooks = ensureUserBucket()
      if (!userBooks) return

      const existingBook = userBooks.find((item) => item.id === book.id)

      if (existingBook) {
        Object.assign(existingBook, book, { status })
        return
      }

      userBooks.push({
        ...book,
        status,
        addedAt: new Date().toISOString(),
      })
    }

    function setReview(
      bookId: string,
      review: { userRating?: number; userReview?: string },
    ) {
      const userBooks = ensureUserBucket()
      if (!userBooks) return

      const existingBook = userBooks.find((item) => item.id === bookId)
      if (!existingBook) return

      existingBook.userRating =
        typeof review.userRating === 'number' && review.userRating > 0
          ? review.userRating
          : undefined
      existingBook.userReview = review.userReview?.trim() || undefined
    }

    function removeBook(bookId: string) {
      const key = currentUserKey.value
      if (!key || !booksByUser.value[key]) return

      booksByUser.value[key] = booksByUser.value[key].filter(
        (book) => book.id !== bookId,
      )
    }

    return {
      booksByUser,
      books,
      totalBooks,
      getBook,
      getStatus,
      setStatus,
      setReview,
      removeBook,
    }
  },
  {
    persist: {
      pick: ['booksByUser'],
    },
  },
)