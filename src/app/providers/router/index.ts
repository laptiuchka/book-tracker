import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/entities/auth'

const APP_TITLE = 'Book Tracker'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'catalog',
      component: () => import('@/pages/catalog').then((m) => m.CatalogPage),
      meta: { title: 'Каталог' },
    },
    {
      path: '/books/:id',
      name: 'book-details',
      component: () => import('@/pages/book-details').then((m) => m.BookDetailsPage),
      meta: { title: 'Деталі книги' },
    },
    {
      path: '/library',
      name: 'my-library',
      component: () => import('@/pages/my-library').then((m) => m.MyLibraryPage),
      meta: { requiresAuth: true, title: 'Моя бібліотека' },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/pages/login').then((m) => m.LoginPage),
      meta: { guestOnly: true, title: 'Вхід' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/not-found').then((m) => m.NotFoundPage),
      meta: { title: 'Сторінку не знайдено' },
    },
  ],
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { name: 'catalog' }
  }

  return true
})

router.afterEach((to) => {
  const pageTitle = to.meta.title as string | undefined
  document.title = pageTitle ? `${pageTitle} | ${APP_TITLE}` : APP_TITLE
})