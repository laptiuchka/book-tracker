<script setup lang="ts">
import { LoginForm } from '@/features/auth'
</script>

<template>
  <section class="login-page">
    <div class="login-page__card">
      <header class="login-page__header">
        <i class="pi pi-book login-page__icon" aria-hidden="true" />
        <h1 class="login-page__title">Вхід у Book Tracker</h1>
        <p class="login-page__subtitle">
          Увійдіть, щоб додавати книги до власної бібліотеки та залишати нотатки.
        </p>
      </header>

      <LoginForm />
    </div>
  </section>
</template>

<style lang="scss" scoped>
.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 180px);
  padding: 1.5rem 1rem;

  &__card {
    width: 100%;
    max-width: 420px;
    padding: 2rem;
    background-color: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: 14px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
  }

  &__header {
    text-align: center;
    margin-bottom: 1.5rem;
  }

  &__icon {
    font-size: 2rem;
    color: var(--accent-color, #2563eb);
    margin-bottom: 0.5rem;
  }

  &__title {
    margin: 0;
    font-size: 1.5rem;
    font-weight: 800;
    color: var(--text-primary);
  }

  &__subtitle {
    margin: 0.5rem 0 0;
    font-size: 0.9rem;
    color: var(--text-secondary);
    line-height: 1.45;
  }
}
</style>