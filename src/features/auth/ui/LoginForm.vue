<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { useToast } from 'primevue/usetoast'
import InputText from 'primevue/inputtext'
import Password from 'primevue/password'
import { useAuthStore } from '@/entities/auth'
import { AppButton } from '@/shared/ui'
import { loginSchema, type LoginFormValues } from '../model/schema'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const authStore = useAuthStore()

const {
  defineField,
  handleSubmit,
  errors,
  isSubmitting,
} = useForm<LoginFormValues>({
  validationSchema: toTypedSchema(loginSchema),
  initialValues: {
    email: '',
    password: '',
  },
})

const [email, emailAttrs] = defineField('email')
const [password, passwordAttrs] = defineField('password')

const onSubmit = handleSubmit(async (values) => {
  const user = await authStore.login({
    email: values.email,
    password: values.password,
  })

  toast.add({
    severity: 'success',
    summary: 'Вхід виконано',
    detail: `Вітаємо, ${user.name}!`,
    life: 3000,
  })

  const redirectPath =
    typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : '/'

  await router.push(redirectPath)
})
</script>

<template>
  <form class="login-form" novalidate @submit.prevent="onSubmit">
    <div class="login-form__field">
      <label for="login-email" class="login-form__label">Email</label>
      <InputText
        id="login-email"
        v-model="email"
        v-bind="emailAttrs"
        type="email"
        autocomplete="email"
        placeholder="reader@example.com"
        :invalid="Boolean(errors.email)"
        class="login-form__control"
      />
      <small v-if="errors.email" class="login-form__error">
        {{ errors.email }}
      </small>
    </div>

    <div class="login-form__field">
      <label for="login-password" class="login-form__label">Пароль</label>
      <Password
        v-model="password"
        v-bind="passwordAttrs"
        input-id="login-password"
        :feedback="false"
        toggle-mask
        autocomplete="current-password"
        placeholder="Мінімум 6 символів"
        :invalid="Boolean(errors.password)"
        class="login-form__control"
        input-class="login-form__password-input"
      />
      <small v-if="errors.password" class="login-form__error">
        {{ errors.password }}
      </small>
    </div>

    <AppButton
      type="submit"
      label="Увійти"
      icon="pi pi-sign-in"
      :loading="isSubmitting"
      :disabled="isSubmitting"
      class="login-form__submit"
    />
  </form>
</template>

<style lang="scss" scoped>
.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;

  &__field {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }

  &__label {
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--text-primary);
  }

  &__control {
    width: 100%;
  }

  :deep(.login-form__password-input) {
    width: 100%;
  }

  &__error {
    font-size: 0.8rem;
    color: #dc2626;
  }

  &__submit {
    width: 100%;
    margin-top: 0.25rem;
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
}
</style>