import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router/index.js'

const app = createApp(App)

app.use(createPinia())
app.use(router)

app.mount('#app')

console.log('🚀 Приложение запущено!')
console.log('👤 Тестовые пользователи:')
console.log('   - Менеджер: manager@example.com / password123')
console.log('   - Инженер: engineer@example.com / password123') 
console.log('   - Наблюдатель: observer@example.com / password123')