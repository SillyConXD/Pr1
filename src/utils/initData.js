// Инициализация тестовых данных
export const initSampleData = () => {
  console.log('🔄 Инициализация данных...')
  
  // Пользователи
  if (!localStorage.getItem('defect_management_users')) {
    const users = [
      {
        id: '1',
        name: 'Иванов Алексей',
        email: 'manager@example.com',
        password: 'password123',
        role: 'manager',
        createdAt: new Date().toISOString(),
        isActive: true
      },
      {
        id: '2',
        name: 'Петров Сергей',
        email: 'engineer@example.com',
        password: 'password123',
        role: 'engineer',
        createdAt: new Date().toISOString(),
        isActive: true
      },
      {
        id: '3',
        name: 'Сидорова Мария',
        email: 'observer@example.com',
        password: 'password123',
        role: 'observer',
        createdAt: new Date().toISOString(),
        isActive: true
      }
    ]
    localStorage.setItem('defect_management_users', JSON.stringify(users))
    console.log('✅ Тестовые пользователи созданы')
  }

  // Проекты
  if (!localStorage.getItem('defect_management_projects')) {
    const projects = [
      {
        id: 'project-1',
        name: 'ЖК "Северный"',
        description: 'Многоэтажный жилой комплекс в северной части города',
        manager: 'Иванов Алексей',
        status: 'active',
        createdAt: new Date().toISOString(),
        createdBy: 'Система'
      },
      {
        id: 'project-2',
        name: 'Бизнес-центр "Центральный"',
        description: 'Офисный комплекс класса А в центре города',
        manager: 'Иванов Алексей',
        status: 'active',
        createdAt: new Date().toISOString(),
        createdBy: 'Система'
      }
    ]
    localStorage.setItem('defect_management_projects', JSON.stringify(projects))
    console.log('✅ Тестовые проекты созданы')
  }

  // Дефекты
  if (!localStorage.getItem('defect_management_defects')) {
    const defects = [
      {
        id: 'defect-1',
        title: 'Трещина в фундаменте блока А',
        description: 'Обнаружена вертикальная трещина шириной 2-3 мм в северной стене фундамента',
        priority: 'Высокий',
        status: 'Новый',
        assignee: 'Петров Сергей',
        projectId: 'project-1',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: 'Иванов Алексей',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        attachments: [],
        comments: [],
        history: [
          {
            action: 'created',
            timestamp: new Date().toISOString(),
            user: 'Иванов Алексей',
            changes: { status: 'new' }
          }
        ]
      },
      {
        id: 'defect-2',
        title: 'Протечка кровли в районе вентиляционной шахты',
        description: 'Во время дождя наблюдается протечка в районе вентиляционной шахты 4 этажа',
        priority: 'critical',
        status: 'in_progress',
        assignee: 'Кровельная бригада',
        projectId: 'project-2',
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: 'Петров Сергей',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        attachments: [],
        comments: [
          {
            id: 'comment-1',
            text: 'Выявлена причина - повреждение гидроизоляции',
            author: 'Кровельная бригада',
            timestamp: new Date().toISOString(),
            attachments: []
          }
        ],
        history: [
          {
            action: 'created',
            timestamp: new Date().toISOString(),
            user: 'Петров Сергей',
            changes: { status: 'new' }
          },
          {
            action: 'updated',
            timestamp: new Date().toISOString(),
            user: 'Петров Сергей',
            changes: { status: 'in_progress' }
          }
        ]
      }
    ]
    localStorage.setItem('defect_management_defects', JSON.stringify(defects))
    console.log('✅ Тестовые дефекты созданы')
  }

  console.log('✅ Инициализация данных завершена')
}