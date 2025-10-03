import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/defects'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/components/auth/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/components/auth/Register.vue')
  },
  {
    path: '/defects',
    name: 'Defects',
    component: () => import('@/components/defects/DefectList.vue')
  },
  {
    path: '/reports',
    name: 'Reports', 
    component: () => import('@/components/reports/Reports.vue')
  },
  {
  path: '/projects',
  name: 'Projects',
  component: () => import('@/components/projects/ProjectList.vue')
}
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// Защита маршрутов
router.beforeEach((to, from, next) => {
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null')
  const publicPages = ['/login', '/register']
  
  if (!publicPages.includes(to.path) && !currentUser) {
    next('/login')
  } else {
    next()
  }
})

export default router