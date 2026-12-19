import { z } from 'zod'

export const MAX_NOTE_PAGE = 10000

export const noteSchema = z.object({
  title: z
    .string({ required_error: 'Вкажіть заголовок' })
    .trim()
    .min(3, 'Заголовок має містити щонайменше 3 символи')
    .max(80, 'Заголовок не може бути довшим за 80 символів'),
  text: z
    .string({ required_error: 'Напишіть текст нотатки' })
    .trim()
    .min(10, 'Нотатка має містити щонайменше 10 символів')
    .max(2000, 'Нотатка не може бути довшою за 2000 символів'),
  page: z.preprocess(
    (value) => (value === null || value === undefined ? '' : String(value)),
    z
      .string()
      .trim()
      .regex(/^\d*$/, 'Вкажіть номер сторінки цілим числом')
      .refine(
        (value) => value === '' || (Number(value) >= 1 && Number(value) <= MAX_NOTE_PAGE),
        `Сторінка має бути від 1 до ${MAX_NOTE_PAGE}`,
      )
      .transform((value) => (value === '' ? undefined : Number(value))),
  ),
})

export type NoteFormValues = z.input<typeof noteSchema>

export type NoteFormResult = z.output<typeof noteSchema>

export const emptyNoteForm: NoteFormValues = {
  title: '',
  text: '',
  page: '',
}