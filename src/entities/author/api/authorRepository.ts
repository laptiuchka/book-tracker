import { HttpClient } from '@/shared/api'
import type { Author, OpenLibraryAuthorDto } from '../model/types'

const FALLBACK_AVATAR = 'https://placehold.co/200x200/e2e8f0/475569?text=No+Photo'

function extractBio(bio?: string | { value?: string }): string {
    if (!bio) return 'Біографія автора відсутня у базі Open Library.'
    if (typeof bio === 'string') return bio
    return bio.value || 'Біографія автора відсутня у базі Open Library.'
}

function getWikipediaUrl(dto: OpenLibraryAuthorDto): string | undefined {
    const urls = [
        dto.wikipedia,
        ...(dto.links || []).map((link) => link.url),
    ]

    for (const value of urls) {
        if (!value) continue

        try {
            const url = new URL(value)

            if (
                (url.protocol === 'https:' || url.protocol === 'http:') &&
                (url.hostname === 'wikipedia.org' || url.hostname.endsWith('.wikipedia.org')) &&
                !url.username &&
                !url.password
            ) {
                url.protocol = 'https:'
                return url.toString()
            }
        } catch {
            continue
        }
    }

    const name = dto.name?.trim()

    if (!name) return undefined

    return `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(name)}`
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
        wikipediaUrl: getWikipediaUrl(dto),
    }
}

export const authorRepository = {
    async getById(authorId: string): Promise<Author> {
        const cleanId = authorId.replace('/authors/', '')
        const dto = await HttpClient.get<OpenLibraryAuthorDto>(`/authors/${cleanId}.json`)
        return mapAuthorDtoToModel(cleanId, dto)
    },
}