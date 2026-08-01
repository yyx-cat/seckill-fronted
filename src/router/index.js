import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/userStore'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/user/HomePage.vue')
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/user/Login.vue')
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: () => import('../views/user/ProductDetail.vue')
  },
  {
    path: '/search',
    name: 'SearchResults',
    component: () => import('../views/user/SearchResults.vue')
  },
  {
    path: '/cart',
    name: 'Cart',
    component: () => import('../views/user/CartPage.vue')
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: () => import('../views/user/CheckoutPage.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/orders',
    name: 'OrderList',
    component: () => import('../views/user/OrderList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/order/:orderSn',
    name: 'OrderDetail',
    component: () => import('../views/user/OrderDetail.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/pay',
    name: 'Pay',
    component: () => import('../views/user/Pay.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/pay/result',
    name: 'PayResult',
    component: () => import('../views/user/PayResult.vue')
  },
  {
    path: '/profile',
    name: 'Profile',
    component: () => import('../views/user/Profile.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/seckill',
    name: 'Seckill',
    component: () => import('../views/seckill/SeckillPage.vue')
  },
  {
    path: '/seckill/detail/:id',
    name: 'SeckillDetail',
    component: () => import('../views/seckill/SeckillDetail.vue')
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('../views/admin/AdminLogin.vue')
  },
  {
    path: '/admin',
    component: () => import('../components/AdminLayout.vue'),
    meta: { requiresAuth: true, requiredRole: 'ADMIN' },
    children: [
      {
        path: '',
        name: 'AdminDashboard',
        component: () => import('../views/admin/AdminDashboard.vue')
      },
      {
        path: 'products',
        name: 'ProductManage',
        component: () => import('../views/admin/ProductManage.vue')
      },
      {
        path: 'orders',
        name: 'OrderManage',
        component: () => import('../views/admin/OrderManage.vue')
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.meta.requiresAuth) {
    if (!userStore.isLoggedIn) {
      next({ name: 'Login', query: { redirect: to.fullPath } })
      return
    }
    
    if (to.meta.requiredRole && userStore.role !== to.meta.requiredRole) {
      next({ name: 'Home' })
      return
    }
  }
  
  next()
})

export default router
