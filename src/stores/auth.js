import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authService } from '@/services/authService.js'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const isAuthenticated = computed(() => !!user.value)

  const login = async (email, password) => {
    try {
      console.log('Store: попытка входа', email)
      const userData = authService.login(email, password)
      user.value = userData
      console.log('Store: вход успешен', userData)
      return userData
    } catch (error) {
      console.error('Store: ошибка входа', error)
      throw error
    }
  }

  const logout = () => {
    user.value = null
    authService.logout()
  }

  const checkPermission = (permission) => {
    return authService.hasPermission(user.value, permission)
  }

  // Восстановление сессии при загрузке
  const init = () => {
    const currentUser = authService.getCurrentUser()
    if (currentUser) {
      user.value = currentUser
    }
  }

  return {
    user,
    isAuthenticated,
    login,
    logout,
    checkPermission,
    init
  }
})