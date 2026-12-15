
<script setup lang="ts">
import { useRouter } from 'vue-router'
import { AppButton } from '@/shared/ui'

const router = useRouter()

function goToCatalog() {
  router.push({ name: 'catalog' })
}
</script>

<template>
  <section class="not-found-page">
    <div class="not-found-page__content">
      <div class="not-found-page__icon">
        <i class="pi pi-book" aria-hidden="true" />
      </div>

      <span class="not-found-page__code">404</span>

      <h1 class="not-found-page__title">
        Сторінку не знайдено
      </h1>

      <p class="not-found-page__description">
        Можливо, сторінку було видалено або ви ввели неправильну адресу.
      </p>

      <AppButton
          label="Повернутися до каталогу"
          icon="pi pi-arrow-left"
          class="not-found-page__button"
          @click="goToCatalog"
      />
    </div>
  </section>
</template>

<style lang="scss" scoped>
.not-found-page {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 70vh;
  padding: 1rem;

  &__content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    width: 100%;
    max-width: 540px;
    padding: 3rem 2rem;
    text-align: center;
    background-color: var(--bg-card);
    border: 1px solid var(--border-color);
    border-radius: 12px;
  }

  &__icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 80px;
    height: 80px;
    border-radius: 50%;
    background-color: var(--bg-secondary);
    color: var(--accent-color);
    font-size: 2rem;
  }

  &__code {
    font-size: 5rem;
    font-weight: 800;
    line-height: 1;
    color: var(--accent-color);
  }

  &__title {
    margin: 0;
    font-size: 1.75rem;
    color: var(--text-primary);
  }

  &__description {
    margin: 0;
    max-width: 360px;
    line-height: 1.6;
    color: var(--text-secondary);
  }

  &__button {
    margin-top: 0.5rem;
  }

  @media (max-width: 480px) {
    padding: 0;

    &__content {
      padding: 2rem 1rem;
    }

    &__code {
      font-size: 4rem;
    }

    &__title {
      font-size: 1.4rem;
    }

    &__button {
      width: 100%;
    }
  }
}
</style>
