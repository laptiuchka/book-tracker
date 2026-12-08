<script setup lang="ts">
import Toast from 'primevue/toast'
</script>

<template>
  <div class="app-layout">
    <main class="app-layout__main">
      <router-view />
    </main>
    <Toast />
  </div>
</template>

<style lang="scss" scoped>
.app-layout {
  min-height: 100vh;

  &__main {
    max-width: 1200px;
    margin: 0 auto;
    padding: 1.5rem 1rem;
  }
}
</style>