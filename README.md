# Book Tracker

SPA-застосунок для пошуку книг через Open Library API, перегляду детальної інформації про твори й авторів та ведення особистої читацької бібліотеки зі статусами читання, оцінками, відгуками та нотатками. Підсумковий командний проєкт лабораторної роботи №7 з інженерії клієнтських веб-систем.

## Посилання

* **Live-версія (Vercel):** https://book-tracker-tania-e68c.vercel.app/
* **GitHub-репозиторій:** https://github.com/laptiuchka/book-tracker
* **Дошка задач (GitHub Projects):** https://github.com/users/laptiuchka/projects/1

## Технологічний стек

* **Core:** Vue 3.5+ (Composition API, `<script setup lang="ts">`), TypeScript (`strict: true`, без `any`), Vite
* **Роутинг і стан:** Vue Router 4 (History API, lazy routes, navigation guards), Pinia + `pinia-plugin-persistedstate`
* **UI і стилізація:** PrimeVue + PrimeIcons (тема Aura з кастомними CSS-токенами світлої/темної теми), SCSS + методологія **BEM**
* **Форми та валідація:** VeeValidate + Zod (`@vee-validate/zod`)
* **Якість коду та автоматизація:** ESLint (Flat Config + `eslint-plugin-boundaries`), Steiger (`lint:fsd`), `vue-tsc`, Husky, GitHub Actions CI, деплой на Vercel

### Чому обрано PrimeVue + SCSS (BEM)

1. **Готові доступні примітиви.** Замість написання з нуля складних інтерактивних компонентів (`Paginator`, `ConfirmDialog`, `Toast`, `Rating`, `ScrollTop`, `Select`) використано PrimeVue із вбудованою клавіатурною навігацією та ARIA-атрибутами.
2. **Ізоляція стилів і передбачуваність (BEM + scoped SCSS).** Власні компоненти стилізуються через `<style lang="scss" scoped>` за методологією BEM (`.block`, `.block__element`, `.block--modifier`), що виключає конфлікти селекторів у командній роботі.
3. **Єдина система тем.** Світла й темна («кава з молоком») теми керуються через CSS-змінні в `src/app/styles/main.scss` з перевизначенням токенів PrimeVue (`--p-primary-*`, `--p-paginator-*`, `--p-dialog-*`).

## Джерело даних (Open Library API)

Усі дані про книги, авторів та обкладинки завантажуються з публічного [Open Library API](https://openlibrary.org/developers/api) (ключі та `.env`-файли не потрібні):

| Ендпоінт | Призначення |
| --- | --- |
| `GET https://openlibrary.org/search.json` | Пошук книг за запитом (`q`, за замовчуванням `subject:fiction`), пагінація (`page`, `limit`) і сортування (`sort`), а також дозавантаження `first_publish_year` за `key:/works/:workId` (`fields=key,first_publish_year&limit=1`), якщо в деталях твору відсутня дата |
| `GET https://openlibrary.org/works/:workId.json` | Детальна інформація про твір (опис, до 10 тем/жанрів `subjects`, автори, обкладинки, `first_publish_date`) |
| `GET https://openlibrary.org/authors/:authorId.json` | Інформація про автора (ім'я, біографія, дата народження, фото, безпечно перевірене посилання на Wikipedia або fallback-пошук за іменем) |
| `https://covers.openlibrary.org/b/id/:coverId-M.jpg` (або `-L.jpg`) | Обкладинки книг (розмір `M` у каталозі, `L` на сторінці деталей; fallback-заглушка при відсутності) |
| `https://covers.openlibrary.org/a/id/:photoId-M.jpg` | Фото авторів (із fallback-заглушкою при відсутності) |

Запити проходять через `src/shared/api/http-client.ts`, а відповіді API перетворюються з DTO у типізовані доменні моделі всередині `entities/book` та `entities/author`.

## Команда та розподіл відповідальності

| Учасник | GitHub | Зона відповідальності (FSD-слайси) |
| --- | --- | --- |
| Лаптюк Тетяна | [@laptiuchka](https://github.com/laptiuchka) (тімлід) | `app`, `shared` (`api`, `ui`, `lib`), `entities/book`, `entities/author`, `entities/auth`, `widgets/header`, `features/search-books`, `features/theme-toggle`, `features/auth`, `features/toggle-favorite`, `pages/catalog`, `pages/login`; CI, deploy, README |
| Кавуля Леонід | [@Chico123412](https://github.com/Chico123412) (розробник) | `entities/library`, `features/reading-status`, `pages/book-details`, `pages/not-found` |
| Кваснюк Богдан | [@044bondar](https://github.com/044bondar) (розробник) | `entities/note`, `features/filter-library`, `features/manage-book-notes`, `pages/my-library` |

## Архітектура проєкту (Feature-Sliced Design)

Застосунок побудовано за методологією **FSD** (6 шарів зверху вниз: `app` → `pages` → `widgets` → `features` → `entities` → `shared`). Правила імпортів контролюються автоматично через `eslint-plugin-boundaries` та `steiger src`:

* імпорти дозволені лише з нижчих шарів;
* слайси одного шару не імпортують один одного напряму;
* доступ до слайсу відбувається виключно через його публічний `index.ts`.

```text
src/
├── app/       # Точка входу, роутер (guards, lazy), глобальні стилі тем, App.vue (футер, Toast, ConfirmDialog, ScrollTop)
├── pages/     # catalog, book-details, my-library, login, not-found (404)
├── widgets/   # header (навігація, лічильник бібліотеки, перемикач теми, авторизація)
├── features/  # auth, search-books, theme-toggle, toggle-favorite, reading-status, filter-library, manage-book-notes
├── entities/  # book, author, auth, library, note (моделі, DTO-мапери, репозиторії, Pinia-стори)
└── shared/    # api (http-client), lib (useConfirmRemoval тощо), ui (AppButton, AppInput, AppCard, AppStateBox)

```

## Управління станом (Server State vs Client State)

| Тип стану | Що включає | Як реалізовано |
| --- | --- | --- |
| **Server State** | Каталог книг, пагінація, деталі творів, інформація про авторів | Запити через `http-client.ts` і репозиторії в `entities/`, DTO-мапінг, стани `loading` / `error` / `empty` через `AppStateBox` |
| **Client State** | Сесія (`auth`), особиста бібліотека (`booksByUser`), нотатки (`notesByUser`), відгуки/оцінки, обрана тема | Pinia setup stores із `pinia-plugin-persistedstate` у `localStorage`. Дані бібліотеки та нотаток ізольовані по `user.id` (нормалізованому `email`) |
| **URL Query State** | Пошуковий запит, вибраний жанр (`subject`), номер сторінки, вкладка бібліотеки | Двостороння синхронізація з `route.query` для роботи кнопок «Назад/Вперед» та можливості ділитися посиланням |

**Примітка щодо авторизації:** оскільки застосунок є SPA без власного бекенду, вхід у систему та ізоляція бібліотеки/нотаток за `email` реалізовані на клієнті в `localStorage` для демонстрації роботи `navigation guards`, `action guards` та валідації форм.

## Реалізовані розширення та UX-можливості

* **Валідація форм (VeeValidate + Zod):** форма входу (`LoginPage`) та CRUD-форма нотаток до книг (`manage-book-notes`) із типізованими схемами та повідомленнями про помилки.
* **Lazy-завантаження маршрутів:** усі сторінки підключаються через `() => import(...)` в окремі JS-чанки.
* **Захист маршрутів та дій:** `navigation guards` у роутері (`meta.requiresAuth` для `/library` з редиректом на `/login?redirect=...`) та перевірка авторизації при додаванні в обране/створенні нотаток.
* **Кешування каталогу та анімації переходів:** `<KeepAlive include="CatalogPage">` зберігає стан каталогу при переході до деталей книги, а `<Transition name="page-fade" mode="out-in">` забезпечує плавну навігацію.
* **Темна тема з persistence:** перемикач у хедері, збереження вибору в `localStorage` та адаптивні кольори для всіх компонентів і PrimeVue-елементів.
* **Додатковий UX:** діалог підтвердження видалення (`ConfirmDialog`), сповіщення (`Toast`), кнопка швидкого повернення нагору (`ScrollTop`), клікабельні теги жанрів і посилання на Wikipedia автора, адаптивний футер.

## Запуск локально

Потрібен **Node.js 22+**.

```bash
git clone [https://github.com/laptiuchka/book-tracker.git](https://github.com/laptiuchka/book-tracker.git)
cd book-tracker
npm install
npm run dev

```

За замовчуванням застосунок доступний за адресою `http://localhost:5173`. Змінні оточення (`.env`) не потрібні.

### Доступні npm-скрипти

| Команда | Опис |
| --- | --- |
| `npm run dev` | Запуск локального dev-сервера Vite |
| `npm run build` | Перевірка типів (`vue-tsc --noEmit`) та production-збірка у `dist/` |
| `npm run preview` | Локальний перегляд зібраної production-версії |
| `npm run type-check` | Перевірка типів TypeScript без генерації файлів |
| `npm run lint` | Перевірка коду та FSD-імпортів через ESLint |
| `npm run lint:fsd` | Перевірка архітектури Feature-Sliced Design через Steiger |

## Деплой на Vercel

Проєкт налаштовано як статичний SPA (`Build Command: npm run build`, `Output Directory: dist`). Файл `vercel.json` у корені перенаправляє всі маршрути на `/index.html`, щоб пряме відкриття та оновлення сторінок на кшталт `/library` або `/books/:id` працювало без помилки 404.