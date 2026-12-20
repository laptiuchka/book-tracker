<script setup lang="ts">
import ConfirmDialog from 'primevue/confirmdialog'
import ScrollTop from 'primevue/scrolltop'
import Toast from 'primevue/toast'
import { AppHeader } from '@/widgets/header'
</script>

<template>
  <div class="app-layout">
    <AppHeader />

    <main class="app-layout__main">
      <router-view v-slot="{ Component }">
        <Transition name="page-fade" mode="out-in">
          <KeepAlive include="CatalogPage">
            <component :is="Component" />
          </KeepAlive>
        </Transition>
      </router-view>
    </main>

    <footer class="app-footer">
      <div class="app-footer__container">
        <span class="app-footer__copy">© 2026 Book Tracker</span>
        <nav class="app-footer__links" aria-label="Додаткові посилання">
          <a
            href="https://openlibrary.org/developers/api"
            target="_blank"
            rel="noopener noreferrer"
            class="app-footer__link"
          >
            Open Library API
          </a>
          <a
            href="https://github.com/laptiuchka/book-tracker"
            target="_blank"
            rel="noopener noreferrer"
            class="app-footer__link"
          >
            GitHub
          </a>
        </nav>
      </div>
    </footer>

    <ConfirmDialog />
    <ScrollTop :threshold="300" />
    <Toast />
  </div>
</template>

<style lang="scss" scoped>
.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-page);
  color: var(--text-primary);

  &__main {
    flex: 1;
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 1.5rem 1.25rem;
  }
}

.app-footer {
  margin-top: auto;
  border-top: 1px solid var(--border-color);
  background-color: var(--bg-card);
  transition: background-color 0.25s ease, border-color 0.25s ease;

  &__container {
    max-width: 1200px;
    margin: 0 auto;
    padding: 1rem 1.25rem;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    font-size: 0.875rem;
    color: var(--text-secondary);
  }

  &__links {
    display: flex;
    align-items: center;
    gap: 1.25rem;
  }

  &__link {
    color: var(--text-secondary);
    text-decoration: none;
    transition: color 0.2s ease;

    &:hover {
      color: var(--accent-color);
    }
  }
}

@media (max-width: 640px) {
  .app-footer {
    &__container {
      flex-direction: column;
      text-align: center;
      padding: 1rem;
      gap: 0.5rem;
    }
  }
}

.page-fade-enter-active,
.page-fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.page-fade-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

.page-fade-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>