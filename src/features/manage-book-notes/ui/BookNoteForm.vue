<script setup lang="ts">
import { computed } from 'vue'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import Textarea from 'primevue/textarea'
import { AppButton, AppInput } from '@/shared/ui'
import {
  emptyNoteForm,
  noteSchema,
  type NoteFormResult,
  type NoteFormValues,
} from '../model/noteSchema'

const props = defineProps<{
  initialValues?: NoteFormValues
  submitLabel?: string
  idPrefix: string
}>()

const emit = defineEmits<{
  submit: [values: NoteFormResult]
  cancel: []
}>()

const { defineField, errors, handleSubmit, isSubmitting, resetForm } = useForm({
  validationSchema: toTypedSchema(noteSchema),
  initialValues: { ...(props.initialValues ?? emptyNoteForm) },
})

const [title] = defineField('title')
const [text] = defineField('text')
const [pageField] = defineField('page')

// z.preprocess робить тип поля unknown, тому приводимо значення до рядка для AppInput
const page = computed<string>({
  get: () => (pageField.value === null || pageField.value === undefined ? '' : String(pageField.value)),
  set: (value) => {
    pageField.value = value
  },
})

const onSubmit = handleSubmit((values) => {
  emit('submit', values)
  resetForm({ values: { ...emptyNoteForm } })
})
</script>

<template>
  <form class="book-note-form" novalidate @submit.prevent="onSubmit">
    <AppInput
        :id="`${idPrefix}-title`"
        v-model="title"
        label="Заголовок"
        placeholder="Наприклад: Улюблена цитата"
        :error="errors.title"
        :disabled="isSubmitting"
    />

    <div class="book-note-form__field">
      <label :for="`${idPrefix}-text`" class="book-note-form__label">Текст нотатки</label>
      <Textarea
          :id="`${idPrefix}-text`"
          v-model="text"
          rows="4"
          auto-resize
          placeholder="Ваші думки про книгу..."
          :invalid="!!errors.text"
          :disabled="isSubmitting"
          class="book-note-form__textarea"
      />
      <small v-if="errors.text" class="book-note-form__error">{{ errors.text }}</small>
    </div>

    <AppInput
        :id="`${idPrefix}-page`"
        v-model="page"
        label="Сторінка (необов'язково)"
        placeholder="Наприклад: 42"
        :error="errors.page"
        :disabled="isSubmitting"
    />

    <div class="book-note-form__actions">
      <AppButton
          type="submit"
          :label="submitLabel ?? 'Зберегти'"
          icon="pi pi-check"
          :loading="isSubmitting"
          :disabled="isSubmitting"
      />
      <AppButton
          label="Скасувати"
          severity="secondary"
          text
          :disabled="isSubmitting"
          @click="emit('cancel')"
      />
    </div>
  </form>
</template>

<style lang="scss" scoped>
.book-note-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;

  &__field {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }

  &__label {
    font-size: 0.9rem;
    font-weight: 600;
  }

  &__textarea {
    width: 100%;
    border-radius: 8px;
  }

  &__error {
    color: #ef4444;
    font-size: 0.8rem;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
}
</style>