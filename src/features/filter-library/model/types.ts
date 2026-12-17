import type { ReadingStatus } from '@/entities/library'

export type LibraryStatusFilter = 'all' | ReadingStatus

export type LibrarySortOption =
    | 'added-desc'
    | 'added-asc'
    | 'title-asc'
    | 'title-desc'
    | 'year-desc'
    | 'year-asc'

export const DEFAULT_LIBRARY_STATUS: LibraryStatusFilter = 'all'
export const DEFAULT_LIBRARY_SORT: LibrarySortOption = 'added-desc'

export const LIBRARY_STATUS_FILTERS: readonly LibraryStatusFilter[] = [
    'all',
    'want-to-read',
    'reading',
    'completed',
]

export const LIBRARY_SORT_OPTIONS: ReadonlyArray<{ value: LibrarySortOption; label: string }> = [
    { value: 'added-desc', label: 'Спочатку нещодавно додані' },
    { value: 'added-asc', label: 'Спочатку давно додані' },
    { value: 'title-asc', label: 'Назва: А → Я' },
    { value: 'title-desc', label: 'Назва: Я → А' },
    { value: 'year-desc', label: 'Рік: новіші' },
    { value: 'year-asc', label: 'Рік: старіші' },
]

export function isLibraryStatusFilter(value: unknown): value is LibraryStatusFilter {
    return LIBRARY_STATUS_FILTERS.some((status) => status === value)
}

export function isLibrarySortOption(value: unknown): value is LibrarySortOption {
    return LIBRARY_SORT_OPTIONS.some((option) => option.value === value)
}