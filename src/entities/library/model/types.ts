export type ReadingStatus = 'want-to-read' | 'reading' | 'completed'

export interface LibraryBook {
  id: string
  title: string
  authors: string[]
  authorIds: string[]
  coverUrl: string
  publishYear?: number
  status: ReadingStatus
  addedAt: string
  userRating?: number
  userReview?: string
}

export const readingStatusLabels: Record<ReadingStatus, string> = {
  'want-to-read': 'Хочу прочитати',
  reading: 'Читаю',
  completed: 'Прочитано',
}