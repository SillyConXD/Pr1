const STORAGE_KEYS = {
  USERS: 'defect_management_users',
  DEFECTS: 'defect_management_defects',
  PROJECTS: 'defect_management_projects',
  COMMENTS: 'defect_management_comments'
}

// Инициализация данных при первом запуске
const initializeStorage = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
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
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users))
  }

  if (!localStorage.getItem(STORAGE_KEYS.PROJECTS)) {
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
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects))
  }

  if (!localStorage.getItem(STORAGE_KEYS.DEFECTS)) {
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
    localStorage.setItem(STORAGE_KEYS.DEFECTS, JSON.stringify(defects))
  }
}

// Вызываем инициализацию при импорте
initializeStorage()

export const storageService = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || '[]')
    } catch {
      return []
    }
  },

  set(key, data) {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  }
}

export const userStorage = {
  getUsers() {
    return storageService.get(STORAGE_KEYS.USERS)
  },

  saveUsers(users) {
    return storageService.set(STORAGE_KEYS.USERS, users)
  },

  addUser(user) {
    const users = this.getUsers()
    users.push(user)
    return this.saveUsers(users)
  }
}

export const defectsStorage = {
  getDefects() {
    return storageService.get(STORAGE_KEYS.DEFECTS)
  },

  saveDefects(defects) {
    return storageService.set(STORAGE_KEYS.DEFECTS, defects)
  },

  addDefect(defect) {
    const defects = this.getDefects()
    defects.push(defect)
    return this.saveDefects(defects)
  },

  updateDefect(id, updates) {
    const defects = this.getDefects()
    const index = defects.findIndex(d => d.id === id)
    if (index !== -1) {
      defects[index] = { ...defects[index], ...updates, updatedAt: new Date().toISOString() }
      return this.saveDefects(defects)
    }
    return false
  },

  deleteDefect(id) {
    const defects = this.getDefects()
    const filtered = defects.filter(d => d.id !== id)
    return this.saveDefects(filtered)
  }
}

export const projectsStorage = {
  getProjects() {
    return storageService.get(STORAGE_KEYS.PROJECTS)
  },

  saveProjects(projects) {
    return storageService.set(STORAGE_KEYS.PROJECTS, projects)
  }
}