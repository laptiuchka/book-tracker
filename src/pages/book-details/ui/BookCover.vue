
<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{
  src: string
  title: string
}>()

const hasError = ref(false)

watch(
    () => props.src,
    () => {
      hasError.value = false
    },
)
</script>

<template>
  <div class="book-cover">
    <img
      v-if="src && !hasError"
      class="book-cover__image"
      :src="src"
      :alt="title"
      @error="hasError = true"
    >

    <div v-else class="book-cover__placeholder">
      <i class="pi pi-book book-cover__icon" aria-hidden="true" />
      <span>Обкладинка відсутня</span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.book-cover {
  width: 100%;
  overflow: hidden;
  border-radius: 12px;
  background-color: var(--bg-secondary);

  &__image {
    display: block;
    width: 100%;
    aspect-ratio: 2 / 3;
    object-fit: contain;
  }

  &__placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    aspect-ratio: 2 / 3;
    color: var(--text-secondary);
  }

  &__icon {
    font-size: 2.5rem;
  }
}
</style>
