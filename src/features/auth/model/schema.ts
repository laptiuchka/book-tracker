import { z } from 'zod'

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Введіть email' })
    .trim()
    .min(1, 'Введіть email')
    .email('Введіть коректну email-адресу'),
  password: z
    .string({ required_error: 'Введіть пароль' })
    .min(6, 'Пароль має містити щонайменше 6 символів'),
})

export type LoginFormValues = z.infer<typeof loginSchema>