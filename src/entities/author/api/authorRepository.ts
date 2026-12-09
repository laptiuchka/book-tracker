import { HttpClient } from '@/shared/api'
import type { Author, OpenLibraryAuthorDto } from '../model/types'

const FALLBACK_AVATAR = 'https://placehold.co/200x200/e2e8f0/475569?text=No+Photo'

function extractBio(bio?: string | { value?: string }): string {
  if (!bio) return 'Біографія автора відсутня у базі Open Library.'
  if (typeof bio === 'string') return bio
  return bio.value || 'Біографія автора відсутня у базі Open Library.'
}

function mapAuthorDtoToModel(id: string, dto: OpenLibraryAuthorDto): Author {
  const validPhotoId = dto.photos?.find((photoId) => photoId > 0)
  const photoUrl = validPhotoId
    ? `https://covers.openlibrary.org/a/id/${validPhotoId}-M.jpg`
    : FALLBACK_AVATAR

  return {
    id,
    name: dto.name || 'Невідомий автор',
    bio: extractBio(dto.bio),
    birthDate: dto.birth_date,
    photoUrl,
  }
}

export const authorRepository = {
  async getById(authorId: string): Promise<Author> {
    const cleanId = authorId.replace('/authors/', '')
    const dto = await HttpClient.get<OpenLibraryAuthorDto>(`/authors/${cleanId}.json`)
    return mapAuthorDtoToModel(cleanId, dto)
  },
}