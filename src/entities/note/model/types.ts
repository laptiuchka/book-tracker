export interface BookNote {
    id: string
    bookId: string
    title: string
    text: string
    page?: number
    createdAt: string
    updatedAt: string
}

export type BookNoteInput = Pick<BookNote, 'bookId' | 'title' | 'text' | 'page'>