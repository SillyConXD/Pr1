import { defectsStorage } from './storageService'

export const reportService = {
  getDefectStats() {
    const defects = defectsStorage.getDefects()
    
    const stats = {
      total: defects.length,
      byStatus: {},
      byPriority: {},
      byAssignee: {},
      recent: defects
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 10)
    }

    defects.forEach(defect => {
      // Статистика по статусам
      stats.byStatus[defect.status] = (stats.byStatus[defect.status] || 0) + 1
      
      // Статистика по приоритетам
      stats.byPriority[defect.priority] = (stats.byPriority[defect.priority] || 0) + 1
      
      // Статистика по исполнителям
      if (defect.assignee) {
        stats.byAssignee[defect.assignee] = (stats.byAssignee[defect.assignee] || 0) + 1
      }
    })

    return stats
  },

  getStatusText(status) {
    const texts = {
      new: 'Новые',
      in_progress: 'В работе',
      under_review: 'На проверке',
      closed: 'Закрытые',
      cancelled: 'Отмененные'
    }
    return texts[status] || status
  },

  getPriorityText(priority) {
    const texts = {
      low: 'Низкий',
      medium: 'Средний',
      high: 'Высокий',
      critical: 'Критический'
    }
    return texts[priority] || priority
  }
}