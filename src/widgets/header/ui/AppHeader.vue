<script setup lang="ts">
import { ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import Drawer from 'primevue/drawer'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { useAuthStore } from '@/entities/auth'
import { useLibraryStore } from '@/entities/library'
import { ThemeToggle } from '@/features/theme-toggle'
import { AppButton } from '@/shared/ui'

const route = useRoute()
const router = useRouter()
const confirm = useConfirm()
const toast = useToast()
const authStore = useAuthStore()
const libraryStore = useLibraryStore()

const isMobileMenuOpen = ref(false)

watch(
  () => route.fullPath,
  () => {
    isMobileMenuOpen.value = false
  },
)

function goToLogin() {
  isMobileMenuOpen.value = false
  router.push({ name: 'login' })
}

function confirmLogout() {
  isMobileMenuOpen.value = false
  confirm.require({
    message: 'Ви впевнені, що хочете вийти з акаунту?',
    header: 'Підтвердження виходу',
    icon: 'pi pi-exclamation-triangle',
    rejectLabel: 'Скасувати',
    acceptLabel: 'Вийти',
    rejectProps: {
      severity: 'secondary',
      outlined: true,
    },
    acceptProps: {
      severity: 'danger',
    },
    accept: () => {
      authStore.logout()
      toast.add({
        severity: 'error',
        summary: 'Ви вийшли з акаунту',
        life: 2500,
      })
      router.push({ name: 'catalog' })
    },
  })
}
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
              v-if="authStore.isAuthenticated && libraryStore.totalBooks > 0"
              class="app-header__badge"
            >
              {{ libraryStore.totalBooks }}
            </span>
          </RouterLink>
        </nav>

        <ThemeToggle />

        <div class="app-header__auth">
          <template v-if="authStore.isAuthenticated">
            <span class="app-header__user">{{ authStore.user?.name }}</span>
            <AppButton
              label="Вийти"
              icon="pi pi-sign-out"
              size="small"
              severity="danger"
              outlined
              class="app-header__logout-btn"
              @click="confirmLogout"
            />
          </template>

          <AppButton
            v-else
            label="Увійти"
            icon="pi pi-sign-in"
            size="small"
            class="app-header__login-btn"
            @click="goToLogin"
          />
        </div>

        <button
          type="button"
          class="app-header__burger"
          aria-label="Відкрити меню навігації"
          :aria-expanded="isMobileMenuOpen"
          @click="isMobileMenuOpen = true"
        >
          <i class="pi pi-bars" aria-hidden="true" />
        </button>
      </div>
    </div>

    <Drawer
      v-model:visible="isMobileMenuOpen"
      position="right"
      header="Меню"
      class="app-header__drawer"
    >
      <nav class="app-header__mobile-nav" aria-label="Мобільна навігація">
        <RouterLink
          to="/"
          class="app-header__mobile-link"
          active-class="app-header__mobile-link--active"
          @click="isMobileMenuOpen = false"
        >
          <i class="pi pi-search" aria-hidden="true" />
          <span>Каталог</span>
        </RouterLink>

        <RouterLink
          to="/library"
          class="app-header__mobile-link"
          active-class="app-header__mobile-link--active"
          @click="isMobileMenuOpen = false"
        >
          <i class="pi pi-bookmark" aria-hidden="true" />
          <span>Моя бібліотека</span>
          <span
            v-if="authStore.isAuthenticated && libraryStore.totalBooks > 0"
            class="app-header__badge"
          >
            {{ libraryStore.totalBooks }}
          </span>
        </RouterLink>
      </nav>

      <div class="app-header__mobile-auth">
        <template v-if="authStore.isAuthenticated">
          <div class="app-header__mobile-user">
            <i class="pi pi-user" aria-hidden="true" />
            <span>{{ authStore.user?.name }}</span>
          </div>
          <AppButton
            label="Вийти"
            icon="pi pi-sign-out"
            severity="danger"
            outlined
            class="app-header__mobile-btn"
            @click="confirmLogout"
          />
        </template>

        <AppButton
          v-else
          label="Увійти"
          icon="pi pi-sign-in"
          class="app-header__login-btn app-header__mobile-btn"
          @click="goToLogin"
        />
      </div>
    </Drawer>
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

  &__auth {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
  }

  &__user {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-primary);
    white-space: nowrap;
  }

  &__login-btn {
    --p-button-primary-background: var(--accent-color);
    --p-button-primary-border-color: var(--accent-color);
    --p-button-primary-hover-background: var(--accent-color);
    --p-button-primary-hover-border-color: var(--accent-color);
    --p-button-primary-active-background: var(--accent-color);
    --p-button-primary-active-border-color: var(--accent-color);
    --p-button-primary-color: var(--bg-card);
    --p-button-primary-hover-color: var(--bg-card);
    --p-button-primary-active-color: var(--bg-card);
    --p-button-focus-ring-color: var(--accent-color);
  }

  &__burger {
    display: none;
    align-items: center;
    justify-content: center;
    width: 2.25rem;
    height: 2.25rem;
    padding: 0;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    background-color: transparent;
    color: var(--text-primary);
    font-size: 1.1rem;
    cursor: pointer;
    transition: background-color 0.2s ease, border-color 0.2s ease;

    &:hover {
      background-color: var(--accent-soft);
      border-color: var(--accent-color);
    }
  }

  &__mobile-nav {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }

  &__mobile-link {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.75rem 0.9rem;
    border-radius: 10px;
    text-decoration: none;
    font-weight: 600;
    font-size: 1rem;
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

  &__mobile-auth {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: 1.5rem;
    padding-top: 1rem;
    border-top: 1px solid var(--border-color);
  }

  &__mobile-user {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    font-size: 0.95rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  &__mobile-btn {
    width: 100%;
  }
}

@media (max-width: 640px) {
  .app-header {
    &__container {
      padding: 0.65rem 1rem;
    }

    &__nav,
    &__auth {
      display: none;
    }

    &__burger {
      display: inline-flex;
    }
  }
}
</style>