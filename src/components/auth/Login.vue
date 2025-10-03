<template>
  <div class="login-container">
    <div class="login-card">
      <h2>Вход в систему</h2>
      
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label class="form-label">Email</label>
          <input 
            v-model="form.email" 
            type="email" 
            class="form-control"
            required 
            placeholder="Введите email"
          >
        </div>

        <div class="form-group">
          <label class="form-label">Пароль</label>
          <input 
            v-model="form.password" 
            type="password" 
            class="form-control"
            required 
            placeholder="Введите пароль"
          >
        </div>

        <button type="submit" :disabled="loading" class="btn btn-primary" style="width: 100%;">
          {{ loading ? 'Вход...' : 'Войти' }}
        </button>

        <div v-if="error" class="error-message">
          {{ error }}
        </div>
      </form>

      <div class="demo-accounts">
        <h3>Тестовые аккаунты:</h3>
        <div class="account-list">
          <div><strong>Менеджер:</strong> manager@example.com / password123</div>
          <div><strong>Инженер:</strong> engineer@example.com / password123</div>
          <div><strong>Наблюдатель:</strong> observer@example.com / password123</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'

export default {
  name: 'Login',
  setup() {
    const router = useRouter()
    const authStore = useAuthStore()

    const form = ref({
      email: 'manager@example.com',
      password: 'password123'
    })
    const loading = ref(false)
    const error = ref('')

    const handleLogin = async () => {
      try {
        loading.value = true
        error.value = ''
        
        console.log('Начало входа...')
        await authStore.login(form.value.email, form.value.password)
        console.log('Вход успешен, переход к дефектам')
        
        router.push('/defects')
      } catch (err) {
        console.error('Ошибка входа:', err)
        error.value = err.message
      } finally {
        loading.value = false
      }
    }

    return {
      form,
      loading,
      error,
      handleLogin
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-card {
  background: white;
  padding: 2rem;
  border-radius: 10px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 400px;
}

.login-card h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #2c3e50;
}

.error-message {
  background: #f8d7da;
  color: #721c24;
  padding: 10px;
  border-radius: 4px;
  margin-top: 1rem;
  text-align: center;
}

.demo-accounts {
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.demo-accounts h3 {
  font-size: 1rem;
  margin-bottom: 0.5rem;
  color: #666;
}

.account-list {
  font-size: 0.9rem;
  color: #666;
}

.account-list div {
  margin-bottom: 0.25rem;
}
</style>