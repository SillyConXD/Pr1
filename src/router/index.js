import { createRouter, createWebHistory } from 'vue-router'
import { authService } from '@/services/authService'

const routes = [
  {
    path: '/',
    redirect: '/defects'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/components/auth/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/defects',
    name: 'Defects',
    component: () => import('@/components/defects/DefectList.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/projects',
    name: 'Projects',
    component: () => import('@/components/projects/ProjectList.vue'),
    meta: { requiresAuth: true, permission: 'read' }
  },
  {
    path: '/reports',
    name: 'Reports',
    component: () => import('@/components/reports/Reports.vue'),
    meta: { requiresAuth: true, permission: 'report' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const currentUser = authService.getCurrentUser()
  
  if (to.meta.requiresAuth && !currentUser) {
    next('/login')
  } else if (to.meta.permission && currentUser && !authService.hasPermission(currentUser, to.meta.permission)) {
    next('/defects')
  } else {
    next()
  }
})

export default router