import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// Создаем тестовые данные
const initData = () => {
  console.log('🔄 Инициализация данных...')
  
  // Пользователи
  if (!localStorage.getItem('defect_users')) {
    const users = [
      {
        id: '1',
        name: 'Менеджер Иванов',
        email: 'manager@example.com',
        password: 'password123',
        role: 'manager',
        createdAt: new Date().toISOString()
      },
      {
        id: '2', 
        name: 'Инженер Петров',
        email: 'engineer@example.com',
        password: 'password123',
        role: 'engineer',
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Наблюдатель Сидоров', 
        email: 'observer@example.com',
        password: 'password123',
        role: 'observer',
        createdAt: new Date().toISOString()
      }
    ]
    localStorage.setItem('defect_users', JSON.stringify(users))
    console.log('✅ Пользователи созданы')
  }

  // Проекты
  if (!localStorage.getItem('defect_projects')) {
    const projects = [
      {
        id: '1',
        name: 'ЖК "Северный"',
        description: 'Многоэтажный жилой комплекс в северной части города'
      },
      {
        id: '2',
        name: 'Бизнес-центр "Центральный"', 
        description: 'Офисный комплекс класса А в центре города'
      }
    ]
    localStorage.setItem('defect_projects', JSON.stringify(projects))
    console.log('✅ Проекты созданы')
  }

  // Дефекты
  if (!localStorage.getItem('defect_defects')) {
    const defects = [
      {
        id: '1',
        title: 'Трещина в фундаменте',
        description: 'Обнаружена вертикальная трещина в северной стене фундамента',
        priority: 'high',
        status: 'new',
        assignee: 'Инженер Петров',
        projectId: '1',
        createdBy: 'Менеджер Иванов',
        createdAt: new Date().toISOString(),
        comments: []
      },
      {
        id: '2',
        title: 'Протечка кровли',
        description: 'Протечка в районе вентиляционной шахты на 4 этаже',
        priority: 'critical',
        status: 'in_progress',
        assignee: 'Кровельная бригада',
        projectId: '2',
        createdBy: 'Инженер Петров',
        createdAt: new Date().toISOString(),
        comments: [
          {
            id: '1',
            text: 'Обнаружено повреждение гидроизоляции',
            author: 'Кровельная бригада',
            timestamp: new Date().toISOString()
          }
        ]
      }
    ]
    localStorage.setItem('defect_defects', JSON.stringify(defects))
    console.log('✅ Дефекты созданы')
  }
}

initData()

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')

console.log('🚀 Приложение запущено успешно!')