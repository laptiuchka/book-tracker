export interface Book {
    id: string
    title: string
    authors: string[]
    authorIds: string[]
    publishYear?: number
    coverUrl: string
}

export interface BookDetails extends Book {
    description: string
    subjects: string[]
}

export interface BookSearchParams {
    query: string
    page: number
    limit: number
    sort?: 'new' | 'old' | 'rating' | ''
}

export interface BookSearchResult {
    items: Book[]
    total: number
}

export interface OpenLibrarySearchDocDto {
    key: string
    title: string
    author_name?: string[]
    author_key?: string[]
    first_publish_year?: number
    cover_i?: number
}

export interface OpenLibrarySearchResponseDto {
    numFound: number
    docs: OpenLibrarySearchDocDto[]
}

export interface OpenLibraryWorkDetailsDto {
    key: string
    title: string
    description?: string | { value?: string }
    first_publish_date?: string
    subjects?: string[]
    covers?: number[]
    authors?: Array<{
        author?: { key: string }
    }>
}