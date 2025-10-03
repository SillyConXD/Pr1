<template>
  <header class="app-header">
    <div class="container">
      <div class="header-content">
        <div class="logo">
          <h1>🚧 Управление дефектами</h1>
        </div>
        
        <nav class="nav-menu">
          <router-link to="/defects" class="nav-link">Дефекты</router-link>
          <router-link to="/projects" class="nav-link" v-if="checkPermission('read')">Проекты</router-link>
          <router-link to="/reports" class="nav-link" v-if="checkPermission('report')">Отчеты</router-link>
        </nav>

        <div class="user-menu">
          <span class="user-name">{{ user?.name }}</span>
          <span class="user-role">({{ getUserRoleText(user?.role) }})</span>
          <button @click="handleLogout" class="btn-logout">Выйти</button>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'

export default {
  name: 'Header',
  setup() {
    const authStore = useAuthStore()
    const router = useRouter()

    const handleLogout = () => {
      authStore.logout()
      router.push('/login')
    }

    const checkPermission = (permission) => {
      return authStore.checkPermission(permission)
    }

    const getUserRoleText = (role) => {
      const roles = {
        manager: 'Менеджер',
        engineer: 'Инженер',
        observer: 'Наблюдатель'
      }
      return roles[role] || role
    }

    return {
      user: authStore.user,
      handleLogout,
      checkPermission,
      getUserRoleText
    }
  }
}
</script>

<style scoped>
.app-header {
  background: #2c3e50;
  color: white;
  padding: 1rem 0;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo h1 {
  font-size: 1.5rem;
  margin: 0;
}

.nav-menu {
  display: flex;
  gap: 2rem;
}

.nav-link {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.nav-link:hover,
.nav-link.router-link-active {
  background-color: #34495e;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.user-name {
  font-weight: 500;
}

.user-role {
  font-size: 0.9rem;
  opacity: 0.8;
}

.btn-logout {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.3s;
}

.btn-logout:hover {
  background: #c0392b;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1rem;
  }
  
  .nav-menu {
    gap: 1rem;
  }
}
</style>