import { HttpClient } from '@/shared/api'
import type {
    Book,
    BookDetails,
    BookSearchParams,
    BookSearchResult,
    OpenLibrarySearchDocDto,
    OpenLibrarySearchResponseDto,
    OpenLibraryWorkDetailsDto,
} from '../model/types'

const FALLBACK_COVER = 'https://placehold.co/300x450/e2e8f0/475569?text=No+Cover'

function buildCoverUrl(coverId?: number, size: 'M' | 'L' = 'M'): string {
    if (!coverId || coverId <= 0) return FALLBACK_COVER
    return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`
}

function extractDescription(desc?: string | { value?: string }): string {
    if (!desc) return 'Опис для цієї книги поки що відсутній.'
    if (typeof desc === 'string') return desc
    return desc.value || 'Опис для цієї книги поки що відсутній.'
}

function extractPublishYear(date?: string): number | undefined {
    const match = date?.match(/\b\d{4}\b/)
    return match ? Number(match[0]) : undefined
}

function mapSearchDocToBook(dto: OpenLibrarySearchDocDto): Book {
    return {
        id: dto.key.replace('/works/', ''),
        title: dto.title || 'Без назви',
        authors: dto.author_name?.length ? dto.author_name : ['Невідомий автор'],
        authorIds: dto.author_key || [],
        publishYear: dto.first_publish_year,
        coverUrl: buildCoverUrl(dto.cover_i, 'M'),
    }
}

function mapWorkDtoToDetails(id: string, dto: OpenLibraryWorkDetailsDto): BookDetails {
    const validCoverId = dto.covers?.find((coverId) => coverId > 0)
    const authorIds =
        dto.authors
            ?.map((item) => item.author?.key?.replace('/authors/', ''))
            .filter((key): key is string => Boolean(key)) || []

    return {
        id,
        title: dto.title || 'Без назви',
        authors: [],
        authorIds,
        publishYear: extractPublishYear(dto.first_publish_date),
        coverUrl: buildCoverUrl(validCoverId, 'L'),
        description: extractDescription(dto.description),
        subjects: dto.subjects?.slice(0, 10) || [],
    }
}

async function fetchPublishYear(workId: string): Promise<number | undefined> {
    try {
        const response = await HttpClient.get<{
            docs: Array<{ key: string; first_publish_year?: number }>
        }>('/search.json', {
            q: `key:/works/${workId}`,
            fields: 'key,first_publish_year',
            limit: 1,
        })

        return response.docs.find(
            (doc) => doc.key.replace('/works/', '') === workId,
        )?.first_publish_year
    } catch {
        return undefined
    }
}

export const bookRepository = {
    async search(params: BookSearchParams): Promise<BookSearchResult> {
        const searchQuery = params.query.trim() || 'subject:fiction'

        const dto = await HttpClient.get<OpenLibrarySearchResponseDto>('/search.json', {
            q: searchQuery,
            page: params.page,
            limit: params.limit,
            sort: params.sort || undefined,
        })

        return {
            items: dto.docs.map(mapSearchDocToBook),
            total: dto.numFound,
        }
    },

    async getById(workId: string): Promise<BookDetails> {
        const cleanId = workId.replace('/works/', '')
        const dto = await HttpClient.get<OpenLibraryWorkDetailsDto>(`/works/${cleanId}.json`)
        const book = mapWorkDtoToDetails(cleanId, dto)

        if (book.publishYear === undefined) {
            book.publishYear = await fetchPublishYear(cleanId)
        }

        return book
    },
}