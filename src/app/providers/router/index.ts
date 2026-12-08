import { createRouter, createWebHistory } from 'vue-router'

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
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/pages/not-found').then((m) => m.NotFoundPage),
    },
  ],
})