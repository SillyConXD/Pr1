<template>
  <div class="login-page">
    <div class="login-card">
      <h2>Вход в систему</h2>
      <form @submit.prevent="login">
        <div class="form-group">
          <label>Email:</label>
          <input v-model="email" type="email" class="form-control" placeholder="Введите email" required>
        </div>
        <div class="form-group">
          <label>Пароль:</label>
          <input v-model="password" type="password" class="form-control" placeholder="Введите пароль" required>
        </div>
        <button type="submit" class="btn btn-primary">Войти</button>
        
        <div v-if="error" class="error">{{ error }}</div>
      </form>

      <div class="register-link">
        <p>Нет аккаунта? <router-link to="/register">Зарегистрируйтесь</router-link></p>
      </div>

      <div class="demo-accounts">
        <h3>Тестовые аккаунты:</h3>
        <div><strong>Менеджер:</strong> manager@example.com / password123</div>
        <div><strong>Инженер:</strong> engineer@example.com / password123</div>
        <div><strong>Наблюдатель:</strong> observer@example.com / password123</div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Login',
  data() {
    return {
      email: 'manager@example.com',
      password: 'password123',
      error: ''
    }
  },
  methods: {
    login() {
      const users = JSON.parse(localStorage.getItem('defect_users') || '[]')
      const user = users.find(u => u.email === this.email && u.password === this.password)
      
      if (user) {
        const { password, ...userWithoutPassword } = user
        localStorage.setItem('currentUser', JSON.stringify(userWithoutPassword))
        this.$router.push('/defects')
      } else {
        this.error = 'Неверный email или пароль'
      }
    }
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea, #764ba2);
  padding: 20px;
}

.login-card {
  background: white;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
  width: 100%;
  max-width: 400px;
}

.login-card h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #2c3e50;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #333;
}

.btn {
  width: 100%;
  margin-top: 1rem;
}

.error {
  color: #e74c3c;
  text-align: center;
  margin-top: 1rem;
  padding: 0.5rem;
  background: #f8d7da;
  border-radius: 4px;
}

.register-link {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
  text-align: center;
}

.register-link a {
  color: #3498db;
  text-decoration: none;
}

.register-link a:hover {
  text-decoration: underline;
}

.demo-accounts {
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
  font-size: 0.9rem;
  color: #666;
}

.demo-accounts h3 {
  font-size: 1rem;
  margin-bottom: 0.5rem;
}
</style>