export interface Author {
  id: string
  name: string
  bio: string
  birthDate?: string
  photoUrl: string
}

export interface OpenLibraryAuthorDto {
  key?: string
  name?: string
  bio?: string | { value?: string }
  birth_date?: string
  photos?: number[]
}