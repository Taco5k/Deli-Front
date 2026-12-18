import { createRouter, createWebHistory } from 'vue-router'
import { auth } from './lib/auth'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: () => import('./views/LoginView.vue'), meta: { public: true, title: 'Sign in' } },
    { path: '/', component: () => import('./views/OverviewView.vue'), meta: { title: 'Overview' } },
    { path: '/orders', component: () => import('./views/OrdersView.vue'), meta: { title: 'Orders' } },
    { path: '/products', component: () => import('./views/ProductsView.vue'), meta: { title: 'Products' } },
    { path: '/categories', component: () => import('./views/CategoriesView.vue'), meta: { title: 'Categories' } },
    { path: '/coupons', component: () => import('./views/CouponsView.vue'), meta: { title: 'Coupons' } },
    { path: '/customers', component: () => import('./views/CustomersView.vue'), meta: { title: 'Customers' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  if (!to.meta.public && !auth.token) return { path: '/login', query: { next: to.fullPath } }
  if (to.path === '/login' && auth.token) return '/'
})

router.afterEach((to) => {
  document.title = `${to.meta.title ?? ''} · Deli Admin`
})
