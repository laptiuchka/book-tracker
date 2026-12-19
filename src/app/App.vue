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