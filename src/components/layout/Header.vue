<template>
  <header class="header">
    <div class="container">
      <div class="header-content">
        <div class="logo">
          <h1>🚧 Управление дефектами</h1>
        </div>
        <nav class="nav-menu">
          <router-link to="/projects">Проекты</router-link>
          <router-link to="/defects">Дефекты</router-link>
          <router-link to="/reports">Отчеты</router-link>
        </nav>
        <div class="user-info">
          <span class="user-name">{{ userName }}</span>
          <span class="user-role">({{ userRole }})</span>
          <button @click="logout" class="btn btn-danger">Выйти</button>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
export default {
  name: 'Header',
  computed: {
    userName() {
      const user = JSON.parse(localStorage.getItem('currentUser') || '{}')
      return user.name || 'Пользователь'
    },
    userRole() {
      const user = JSON.parse(localStorage.getItem('currentUser') || '{}')
      const roles = {
        manager: 'Менеджер',
        engineer: 'Инженер',
        observer: 'Наблюдатель'
      }
      return roles[user.role] || user.role
    }
  },
  methods: {
    logout() {
      localStorage.removeItem('currentUser')
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
.header {
  background: #2c3e50;
  color: white;
  padding: 1rem 0;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo h1 {
  margin: 0;
  font-size: 1.5rem;
}

.nav-menu {
  display: flex;
  gap: 2rem;
}

.nav-menu a {
  color: white;
  text-decoration: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.nav-menu a:hover,
.nav-menu a.router-link-active {
  background-color: #34495e;
}

.user-info {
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

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1rem;
  }
  
  .nav-menu {
    gap: 1rem;
  }
  
  .user-info {
    flex-direction: column;
    gap: 0.5rem;
    text-align: center;
  }
}
</style>