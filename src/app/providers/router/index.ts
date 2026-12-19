import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/entities/auth'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'catalog',
      component: () => import('@/pages/catalog').then((m) => m.CatalogPage),
    },
    {
      path: '/books/:id',
      name: 'book-details',
      component: () => import('@/pages/book-details').then((m) => m.BookDetailsPage),
    },
    {
      path: '/library',
      name: 'my-library',
      component: () => import('@/pages/my-library').then((m) => m.MyLibraryPage),
      meta: { requiresAuth: true },
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/pages/login').then((m) => m.LoginPage),
      meta: { guestOnly: true },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/not-found').then((m) => m.NotFoundPage),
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