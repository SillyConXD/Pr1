import { defectsStorage } from './storageService.js'

export const DEFECT_STATUS = {
  NEW: 'Новый',
  IN_PROGRESS: 'В процессе',
  UNDER_REVIEW: 'Рассматриваемый',
  CLOSED: 'Закрытый',
  CANCELLED: 'Отмененный'
}

export const DEFECT_PRIORITY = {
  LOW: 'Низкий',
  MEDIUM: 'Средний',
  HIGH: 'Высокий',
  CRITICAL: 'Критичный'
}

export const defectsService = {
  getDefects(filters = {}) {
    let defects = defectsStorage.getDefects()
    
    // Фильтрация по поиску
    if (filters.search) {
      const search = filters.search.toLowerCase()
      defects = defects.filter(d => 
        d.title.toLowerCase().includes(search) ||
        d.description.toLowerCase().includes(search) ||
        d.assignee?.toLowerCase().includes(search)
      )
    }
    
    // Фильтрация по статусу
    if (filters.status) {
      defects = defects.filter(d => d.status === filters.status)
    }
    
    // Фильтрация по приоритету
    if (filters.priority) {
      defects = defects.filter(d => d.priority === filters.priority)
    }
    
    // Фильтрация по проекту
    if (filters.projectId) {
      defects = defects.filter(d => d.projectId === filters.projectId)
    }

    // Сортировка
    if (filters.sortBy) {
      defects.sort((a, b) => {
        if (filters.sortOrder === 'desc') {
          return new Date(b[filters.sortBy]) - new Date(a[filters.sortBy])
        }
        return new Date(a[filters.sortBy]) - new Date(b[filters.sortBy])
      })
    }

    return defects
  },

  createDefect(defectData) {
    const defect = {
      id: this.generateId(),
      title: defectData.title,
      description: defectData.description,
      priority: defectData.priority,
      status: DEFECT_STATUS.NEW,
      assignee: defectData.assignee,
      dueDate: defectData.dueDate,
      projectId: defectData.projectId,
      createdBy: defectData.createdBy,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      attachments: defectData.attachments || [],
      comments: [],
      history: [{
        action: 'created',
        timestamp: new Date().toISOString(),
        user: defectData.createdBy,
        changes: { status: DEFECT_STATUS.NEW }
      }]
    }

    defectsStorage.addDefect(defect)
    return defect
  },

  updateDefect(id, updates, user) {
    const defects = defectsStorage.getDefects()
    const defect = defects.find(d => d.id === id)
    
    if (!defect) {
      throw new Error('Дефект не найден')
    }

    const changes = {}
    Object.keys(updates).forEach(key => {
      if (defect[key] !== updates[key]) {
        changes[key] = { from: defect[key], to: updates[key] }
      }
    })

    const updatedDefect = {
      ...defect,
      ...updates,
      updatedAt: new Date().toISOString(),
      history: [
        ...defect.history,
        {
          action: 'updated',
          timestamp: new Date().toISOString(),
          user: user.name,
          changes
        }
      ]
    }

    defectsStorage.updateDefect(id, updatedDefect)
    return updatedDefect
  },

  addComment(defectId, commentData) {
    const comment = {
      id: this.generateId(),
      text: commentData.text,
      author: commentData.author,
      timestamp: new Date().toISOString(),
      attachments: commentData.attachments || []
    }

    const defects = defectsStorage.getDefects()
    const defect = defects.find(d => d.id === defectId)
    
    if (!defect) {
      throw new Error('Дефект не найден')
    }

    const updatedDefect = {
      ...defect,
      comments: [...(defect.comments || []), comment],
      updatedAt: new Date().toISOString()
    }

    defectsStorage.updateDefect(defectId, updatedDefect)
    return updatedDefect
  },

  changeStatus(defectId, newStatus, user) {
    return this.updateDefect(defectId, { 
      status: newStatus 
    }, user)
  },

  deleteDefect(id) {
    return defectsStorage.deleteDefect(id)
  },

  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }
}