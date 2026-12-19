export interface Author {
    id: string
    name: string
    bio: string
    birthDate?: string
    photoUrl: string
    wikipediaUrl?: string
}

export interface OpenLibraryAuthorDto {
    key?: string
    name?: string
    bio?: string | { value?: string }
    birth_date?: string
    photos?: number[]
    wikipedia?: string
    links?: Array<{
        title?: string
        url?: string
    }>
}