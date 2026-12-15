<script setup lang="ts">
import { AppHeader } from '@/widgets/header'
</script>

<template>
  <div class="app-layout">
    <AppHeader />

    <main class="app-layout__main">
      <router-view />
    </main>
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
</style>