import { computed, ref, watch, type Ref } from 'vue'
import { useRoute, useRouter, type LocationQueryRaw } from 'vue-router'
import type { LibraryBook } from '@/entities/library'
import {
    DEFAULT_LIBRARY_SORT,
    DEFAULT_LIBRARY_STATUS,
    isLibrarySortOption,
    isLibraryStatusFilter,
    type LibrarySortOption,
    type LibraryStatusFilter,
} from './types'

type BookComparator = (a: LibraryBook, b: LibraryBook) => number

function compareYears(a: number | undefined, b: number | undefined, direction: 1 | -1): number {
    if (a === undefined && b === undefined) return 0
    if (a === undefined) return 1
    if (b === undefined) return -1
    return (a - b) * direction
}

const comparators: Record<LibrarySortOption, BookComparator> = {
    'added-desc': (a, b) => b.addedAt.localeCompare(a.addedAt),
    'added-asc': (a, b) => a.addedAt.localeCompare(b.addedAt),
    'title-asc': (a, b) => a.title.localeCompare(b.title, 'uk'),
    'title-desc': (a, b) => b.title.localeCompare(a.title, 'uk'),
    'year-desc': (a, b) => compareYears(a.publishYear, b.publishYear, -1),
    'year-asc': (a, b) => compareYears(a.publishYear, b.publishYear, 1),
}

function parseStatus(value: unknown): LibraryStatusFilter {
    return isLibraryStatusFilter(value) ? value : DEFAULT_LIBRARY_STATUS
}

function parseSort(value: unknown): LibrarySortOption {
    return isLibrarySortOption(value) ? value : DEFAULT_LIBRARY_SORT
}

function buildQuery(status: LibraryStatusFilter, sort: LibrarySortOption): LocationQueryRaw {
    const query: LocationQueryRaw = {}

    if (status !== DEFAULT_LIBRARY_STATUS) {
        query.status = status
    }
    if (sort !== DEFAULT_LIBRARY_SORT) {
        query.sort = sort
    }

    return query
}

export function useLibraryFilters(books: Ref<LibraryBook[]>) {
    const route = useRoute()
    const router = useRouter()
    const ownRouteName = route.name

    const status = ref<LibraryStatusFilter>(parseStatus(route.query.status))
    const sort = ref<LibrarySortOption>(parseSort(route.query.sort))

    const counts = computed<Record<LibraryStatusFilter, number>>(() => {
        const result: Record<LibraryStatusFilter, number> = {
            all: books.value.length,
            'want-to-read': 0,
            reading: 0,
            completed: 0,
        }

        for (const book of books.value) {
            result[book.status] += 1
        }

        return result
    })

    const filteredBooks = computed<LibraryBook[]>(() => {
        const visible =
            status.value === 'all'
                ? books.value
                : books.value.filter((book) => book.status === status.value)

        return [...visible].sort(comparators[sort.value])
    })

    const hasActiveFilters = computed(
        () => status.value !== DEFAULT_LIBRARY_STATUS || sort.value !== DEFAULT_LIBRARY_SORT,
    )

    watch([status, sort], ([nextStatus, nextSort]) => {
        if (route.name !== ownRouteName) return

        const query = buildQuery(nextStatus, nextSort)
        if (query.status === route.query.status && query.sort === route.query.sort) return

        router.push({ query })
    })

    watch(
        () => [route.query.status, route.query.sort] as const,
        ([queryStatus, querySort]) => {
            if (route.name !== ownRouteName) return

            status.value = parseStatus(queryStatus)
            sort.value = parseSort(querySort)
        },
    )

    function resetFilters() {
        status.value = DEFAULT_LIBRARY_STATUS
        sort.value = DEFAULT_LIBRARY_SORT
    }

    return {
        status,
        sort,
        counts,
        filteredBooks,
        hasActiveFilters,
        resetFilters,
    }
}