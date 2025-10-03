import { userStorage } from './storageService.js'

export const ROLES = {
  MANAGER: 'manager',
  ENGINEER: 'engineer', 
  OBSERVER: 'observer'
}

export const PERMISSIONS = {
  [ROLES.MANAGER]: ['read', 'write', 'delete', 'assign', 'export', 'report'],
  [ROLES.ENGINEER]: ['read', 'write', 'update_own'],
  [ROLES.OBSERVER]: ['read', 'report']
}

export const authService = {
  login(email, password) {
    console.log('🔐 Попытка входа:', email)
    
    const users = userStorage.getUsers()
    console.log('Найдено пользователей:', users.length)
    
    const user = users.find(u => u.email === email && u.isActive)
    
    if (!user) {
      console.log('❌ Пользователь не найден:', email)
      throw new Error('Пользователь не найден или заблокирован')
    }

    if (user.password !== password) {
      console.log('❌ Неверный пароль для:', email)
      throw new Error('Неверный пароль')
    }

    const userSession = { 
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    }
    
    localStorage.setItem('currentUser', JSON.stringify(userSession))
    console.log('✅ Успешный вход:', userSession)

    return userSession
  },

  logout() {
    localStorage.removeItem('currentUser')
  },

  getCurrentUser() {
    try {
      const user = localStorage.getItem('currentUser')
      return user ? JSON.parse(user) : null
    } catch {
      return null
    }
  },

  hasPermission(user, permission) {
    if (!user || !user.role) return false
    return PERMISSIONS[user.role]?.includes(permission) || false
  }
}