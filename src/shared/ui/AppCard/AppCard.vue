<script setup lang="ts">
defineProps<{
  title?: string
  subtitle?: string
  hoverable?: boolean
}>()
</script>

<template>
  <article class="app-card" :class="{ 'app-card--hoverable': hoverable }">
    <div v-if="$slots.media" class="app-card__media">
      <slot name="media" />
    </div>

    <div class="app-card__body">
      <header v-if="title || subtitle || $slots.header" class="app-card__header">
        <slot name="header">
          <h3 v-if="title" class="app-card__title">{{ title }}</h3>
          <p v-if="subtitle" class="app-card__subtitle">{{ subtitle }}</p>
        </slot>
      </header>

      <div class="app-card__content">
        <slot />
      </div>

      <footer v-if="$slots.footer" class="app-card__footer">
        <slot name="footer" />
      </footer>
    </div>
  </article>
</template>

<style lang="scss" scoped>
.app-card {
  display: flex;
  flex-direction: column;
  background-color: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;

  &--hoverable:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
  }

  &__media {
    width: 100%;
    background-color: var(--bg-secondary);
  }

  &__body {
    display: flex;
    flex-direction: column;
    flex: 1;
    padding: 1.25rem;
    gap: 0.75rem;
  }

  &__title {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--text-primary);
  }

  &__subtitle {
    margin: 0.25rem 0 0;
    font-size: 0.875rem;
    color: var(--text-secondary);
  }

  &__content {
    flex: 1;
  }

  &__footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--border-color);
  }
}
</style>