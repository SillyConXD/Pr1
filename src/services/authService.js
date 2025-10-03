import { userStorage } from './storageService.js'

export const ROLES = {
  MANAGER: 'manager',
  ENGINEER: 'engineer',
  OBSERVER: 'observer'
}

export const PERMISSIONS = {
  [ROLES.MANAGER]: ['read', 'write', 'delete', 'assign', 'export', 'report', 'edit_all'],
  [ROLES.ENGINEER]: ['read', 'write', 'update_own', 'edit_assigned', 'add_comment'],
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
  },

  // Проверка может ли пользователь редактировать дефект
  canEditDefect(user, defect) {
    if (!user) return false
    
    if (this.hasPermission(user, 'edit_all')) {
      return true // Менеджер может редактировать все
    }
    
    if (this.hasPermission(user, 'edit_assigned') && defect.assignee === user.name) {
      return true // Инженер может редактировать назначенные ему дефекты
    }
    
    if (this.hasPermission(user, 'update_own') && defect.createdBy === user.name) {
      return true // Может редактировать свои дефекты
    }
    
    return false
  }
}