<script setup lang="ts">
import { computed } from 'vue'
import Select from 'primevue/select'
import { readingStatusLabels } from '@/entities/library'
import { AppButton } from '@/shared/ui'
import {
  LIBRARY_SORT_OPTIONS,
  type LibrarySortOption,
  type LibraryStatusFilter,
} from '../model/types'

const props = defineProps<{
  status: LibraryStatusFilter
  sort: LibrarySortOption
  counts: Record<LibraryStatusFilter, number>
  canReset?: boolean
}>()

const emit = defineEmits<{
  'update:status': [value: LibraryStatusFilter]
  'update:sort': [value: LibrarySortOption]
  reset: []
}>()

const statusTabs: ReadonlyArray<{ value: LibraryStatusFilter; label: string; icon: string }> = [
  { value: 'all', label: 'Усі', icon: 'pi pi-book' },
  { value: 'want-to-read', label: readingStatusLabels['want-to-read'], icon: 'pi pi-bookmark' },
  { value: 'reading', label: readingStatusLabels.reading, icon: 'pi pi-eye' },
  { value: 'completed', label: readingStatusLabels.completed, icon: 'pi pi-check-circle' },
]

const sortOptions = [...LIBRARY_SORT_OPTIONS]

const selectedSort =computed<LibrarySortOption>({
  get: () => props.sort,
  set: (value) => emit('update:sort', value),
})
</script>

<template>
  <div class="library-filters">
    <div class="library-filters__tabs" role="group" aria-label="Фільтр за статусом читання">
      <button
        v-for="tab in statusTabs"
        :key="tab.value"
        type="button"
        class="library-filters__tab"
        :class="{ 'library-filters__tab--active': tab.value === status }"
        :aria-pressed="tab.value === status"
        @click="emit('update:status', tab.value)"
      >
        <i :class="tab.icon" class="library-filters__tab-icon" />
        <span class="library-filters__tab-label">{{ tab.label }}</span>
        <span class="library-filters__tab-count">{{ counts[tab.value] }}</span>
      </button>
    </div>

    <div class="library-filters__controls">
      <label class="library-filters__label" for="library-sort">Сортування</label>
      <Select
        v-model="selectedSort"
        input-id="library-sort"
        :options="sortOptions"
        option-label="label"
        option-value="value"
        class="library-filters__select"
      />
      <AppButton
        v-if="canReset"
        label="Скинути"
        icon="pi pi-filter-slash"
        severity="secondary"
        text
        @click="emit('reset')"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.library-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid var(--border-color);
  border-radius: 12px;
  background-color: var(--bg-card);

  &__tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  &__tab {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.5rem 0.85rem;
    border: 1px solid var(--border-color);
    border-radius: 999px;
    background: transparent;
    color: var(--text-secondary);
    font: inherit;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;

    &:hover {
      color: var(--text-primary);
      border-color: var(--accent-color);
    }

    &:focus-visible {
      outline: 2px solid var(--accent-color);
      outline-offset: 2px;
    }

    &--active {
      background-color: var(--accent-color);
      border-color: var(--accent-color);
      color: #ffffff;

      &:hover {
        color: #ffffff;
      }
    }
  }

  &__tab-count {
    min-width: 1.5rem;
    padding: 0.05rem 0.4rem;
    border-radius: 999px;
    background-color: var(--bg-secondary);
    color: var(--text-primary);
    font-size: 0.75rem;
    text-align: center;
  }

  &__tab--active &__tab-count {
    background-color: rgba(255, 255, 255, 0.25);
    color: #ffffff;
  }

  &__controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
  }

  &__label {
    font-size: 0.875rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  &__select {
    width: 240px;
    max-width: 100%;
  }

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: stretch;

    &__tabs {
      flex-direction: column;
    }

    &__tab {
      width: 100%;
      justify-content: flex-start;
      white-space: nowrap;
    }

    &__tab-count {
      margin-left: auto;
    }

    &__controls {
      flex-direction: column;
      align-items: stretch;
    }

    &__select {
      width: 100%;
    }
  }
}
</style>