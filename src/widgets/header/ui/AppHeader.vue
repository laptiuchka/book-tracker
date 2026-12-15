<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useLibraryStore } from '@/entities/library'
import { ThemeToggle } from '@/features/theme-toggle'

const libraryStore = useLibraryStore()
</script>

<template>
  <header class="app-header">
    <div class="app-header__container">
      <RouterLink to="/" class="app-header__brand">
        <img
          src="/logo.png"
          alt="Book Tracker logo"
          class="app-header__logo-img"
        >
        <span class="app-header__title">Book Tracker</span>
      </RouterLink>

      <div class="app-header__right">
        <nav class="app-header__nav" aria-label="Головна навігація">
          <RouterLink
            to="/"
            class="app-header__link"
            active-class="app-header__link--active"
          >
            <i class="pi pi-search" aria-hidden="true" />
            <span>Каталог</span>
          </RouterLink>

          <RouterLink
            to="/library"
            class="app-header__link"
            active-class="app-header__link--active"
          >
            <i class="pi pi-bookmark" aria-hidden="true" />
            <span>Моя бібліотека</span>
            <span
              v-if="libraryStore.totalBooks > 0"
              class="app-header__badge"
            >
              {{ libraryStore.totalBooks }}
            </span>
          </RouterLink>
        </nav>

        <ThemeToggle />
      </div>
    </div>
  </header>
</template>

<style lang="scss" scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background-color: var(--bg-card);
  border-bottom: 1px solid var(--border-color);
  transition: background-color 0.25s ease, border-color 0.25s ease;

  &__container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0.75rem 1.25rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  &__brand {
    display: inline-flex;
    align-items: center;
    gap: 0.65rem;
    text-decoration: none;
    color: var(--text-primary);
  }

  &__logo-img {
    width: 34px;
    height: 34px;
    object-fit: contain;
    border-radius: 6px;
  }

    &__title {
        font-family: 'Courgette', cursive;
        font-weight: 400;
        font-size: 1.55rem;
        letter-spacing: 0.02em;
        color: var(--accent-color);
    }

  &__right {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-left: auto;
  }

  &__nav {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }

  &__link {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.5rem 0.85rem;
    border-radius: 8px;
    text-decoration: none;
    font-weight: 600;
    font-size: 0.95rem;
    color: var(--text-secondary);
    transition: background-color 0.2s ease, color 0.2s ease;

    &:hover {
      background-color: var(--accent-soft);
      color: var(--text-primary);
    }

    &--active {
      background-color: var(--accent-soft);
      color: var(--accent-color);
    }
  }

  &__badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 1.35rem;
    height: 1.35rem;
    padding: 0 0.35rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 700;
    background-color: var(--accent-color);
    color: #ffffff;
  }
}

@media (max-width: 640px) {
  .app-header {
    &__container {
      flex-wrap: wrap;
      padding: 0.65rem 1rem;
    }

    &__right {
      width: 100%;
      justify-content: space-between;
      border-top: 1px solid var(--border-color);
      padding-top: 0.5rem;
    }
  }
}
</style>