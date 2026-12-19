import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { LibraryBook, ReadingStatus } from './types'

type LibraryBookInput = Omit<LibraryBook, 'status' | 'addedAt' | 'userRating' | 'userReview'>

export const useLibraryStore = defineStore(
  'library',
  () => {
    const books = ref<LibraryBook[]>([])

    const totalBooks = computed(() => books.value.length)

    function getBook(bookId: string) {
      return books.value.find((book) => book.id === bookId)
    }

    function getStatus(bookId: string): ReadingStatus | undefined {
      return getBook(bookId)?.status
    }

    function setStatus(book: LibraryBookInput, status: ReadingStatus) {
      const existingBook = getBook(book.id)

      if (existingBook) {
        Object.assign(existingBook, book, { status })
        return
      }

      books.value.push({
        ...book,
        status,
        addedAt: new Date().toISOString(),
      })
    }

    function setReview(
      bookId: string,
      review: { userRating?: number; userReview?: string },
    ) {
      const existingBook = getBook(bookId)
      if (!existingBook) return

      existingBook.userRating =
        typeof review.userRating === 'number' && review.userRating > 0
          ? review.userRating
          : undefined
      existingBook.userReview = review.userReview?.trim() || undefined
    }

    function removeBook(bookId: string) {
      books.value = books.value.filter((book) => book.id !== bookId)
    }

    return {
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
    persist: true,
  },
)