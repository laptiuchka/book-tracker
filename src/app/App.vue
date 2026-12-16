<script setup lang="ts">
import ScrollTop from 'primevue/scrolltop'
import Toast from 'primevue/toast'
</script>

<template>
  <div class="app-layout">
    <main class="app-layout__main">
      <router-view v-slot="{ Component }">
        <Transition name="page-fade" mode="out-in">
          <KeepAlive include="CatalogPage">
            <component :is="Component" />
          </KeepAlive>
        </Transition>
      </router-view>
    </main>
    <ScrollTop :threshold="300" />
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