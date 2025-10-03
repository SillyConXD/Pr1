<template>
  <div class="register-page">
    <div class="register-card">
      <h2>Регистрация</h2>
      <form @submit.prevent="register">
        <div class="form-group">
          <label>ФИО:</label>
          <input v-model="form.name" type="text" class="form-control" required>
        </div>
        <div class="form-group">
          <label>Email:</label>
          <input v-model="form.email" type="email" class="form-control" required>
        </div>
        <div class="form-group">
          <label>Пароль:</label>
          <input v-model="form.password" type="password" class="form-control" required>
        </div>
        <div class="form-group">
          <label>Подтвердите пароль:</label>
          <input v-model="form.confirmPassword" type="password" class="form-control" required>
        </div>
        <div class="form-group">
          <label>Роль:</label>
          <select v-model="form.role" class="form-control">
            <option value="engineer">Инженер</option>
            <option value="observer">Наблюдатель</option>
          </select>
        </div>
        <button type="submit" class="btn btn-primary">Зарегистрироваться</button>
        
        <div v-if="error" class="error">{{ error }}</div>
        <div v-if="success" class="success">{{ success }}</div>
      </form>

      <div class="login-link">
        <p>Уже есть аккаунт? <router-link to="/login">Войдите</router-link></p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Register',
  data() {
    return {
      form: {
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'engineer'
      },
      error: '',
      success: ''
    }
  },
  methods: {
    register() {
      // Валидация
      if (this.form.password !== this.form.confirmPassword) {
        this.error = 'Пароли не совпадают'
        return
      }

      if (this.form.password.length < 6) {
        this.error = 'Пароль должен содержать минимум 6 символов'
        return
      }

      // Проверка существующего пользователя
      const users = JSON.parse(localStorage.getItem('defect_users') || '[]')
      const existingUser = users.find(u => u.email === this.form.email)
      
      if (existingUser) {
        this.error = 'Пользователь с таким email уже существует'
        return
      }

      // Создание нового пользователя
      const newUser = {
        id: Date.now().toString(),
        name: this.form.name,
        email: this.form.email,
        password: this.form.password,
        role: this.form.role,
        createdAt: new Date().toISOString()
      }

      users.push(newUser)
      localStorage.setItem('defect_users', JSON.stringify(users))

      this.success = 'Регистрация успешна! Теперь вы можете войти в систему.'
      this.error = ''
      
      // Очистка формы
      this.form = {
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'engineer'
      }

      // Автоматический переход на страницу входа через 2 секунды
      setTimeout(() => {
        this.$router.push('/login')
      }, 2000)
    }
  }
}
</script>

<style scoped>
.register-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea, #764ba2);
  padding: 20px;
}

.register-card {
  background: white;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.2);
  width: 100%;
  max-width: 450px;
}

.register-card h2 {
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

.success {
  color: #27ae60;
  text-align: center;
  margin-top: 1rem;
  padding: 0.5rem;
  background: #d4edda;
  border-radius: 4px;
}

.login-link {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
  text-align: center;
}

.login-link a {
  color: #3498db;
  text-decoration: none;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>