import * as XLSX from 'xlsx'

export const exportService = {
  exportToCSV(defects, filename = 'defects.csv') {
    const headers = ['ID', 'Заголовок', 'Описание', 'Статус', 'Приоритет', 'Исполнитель', 'Срок', 'Проект', 'Создал', 'Дата создания']
    
    const csvData = defects.map(defect => [
      defect.id,
      `"${defect.title}"`,
      `"${defect.description}"`,
      this.getStatusText(defect.status),
      this.getPriorityText(defect.priority),
      defect.assignee || 'Не назначен',
      defect.dueDate ? new Date(defect.dueDate).toLocaleDateString('ru-RU') : 'Не указан',
      this.getProjectName(defect.projectId),
      defect.createdBy,
      new Date(defect.createdAt).toLocaleDateString('ru-RU')
    ])

    const csvContent = [headers, ...csvData]
      .map(row => row.join(','))
      .join('\n')

    this.downloadFile(csvContent, filename, 'text/csv;charset=utf-8;')
  },

  exportToExcel(defects, filename = 'defects.xlsx') {
    const data = defects.map(defect => ({
      'ID': defect.id,
      'Заголовок': defect.title,
      'Описание': defect.description,
      'Статус': this.getStatusText(defect.status),
      'Приоритет': this.getPriorityText(defect.priority),
      'Исполнитель': defect.assignee || 'Не назначен',
      'Срок выполнения': defect.dueDate ? new Date(defect.dueDate).toLocaleDateString('ru-RU') : 'Не указан',
      'Проект': this.getProjectName(defect.projectId),
      'Создал': defect.createdBy,
      'Дата создания': new Date(defect.createdAt).toLocaleDateString('ru-RU'),
      'Дата обновления': new Date(defect.updatedAt).toLocaleDateString('ru-RU')
    }))

    const worksheet = XLSX.utils.json_to_sheet(data)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Дефекты')
    
    // Добавляем лист со статистикой
    const stats = this.calculateStats(defects)
    const statsWorksheet = XLSX.utils.json_to_sheet([stats])
    XLSX.utils.book_append_sheet(workbook, statsWorksheet, 'Статистика')
    
    XLSX.writeFile(workbook, filename)
  },

  calculateStats(defects) {
    const total = defects.length
    const byStatus = {}
    const byPriority = {}
    
    defects.forEach(defect => {
      byStatus[defect.status] = (byStatus[defect.status] || 0) + 1
      byPriority[defect.priority] = (byPriority[defect.priority] || 0) + 1
    })

    return {
      'Всего дефектов': total,
      'Новые': byStatus.new || 0,
      'В работе': byStatus.in_progress || 0,
      'На проверке': byStatus.under_review || 0,
      'Закрытые': byStatus.closed || 0,
      'Низкий приоритет': byPriority.low || 0,
      'Средний приоритет': byPriority.medium || 0,
      'Высокий приоритет': byPriority.high || 0,
      'Критический приоритет': byPriority.critical || 0
    }
  },

  downloadFile(content, filename, mimeType) {
    const blob = new Blob(['\uFEFF' + content], { type: mimeType })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  },

  getStatusText(status) {
    const texts = {
      new: 'Новая',
      in_progress: 'В работе',
      under_review: 'На проверке',
      closed: 'Закрыта',
      cancelled: 'Отменена'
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
  },

  getProjectName(projectId) {
    const projects = {
      'project-1': 'ЖК "Северный"',
      'project-2': 'Бизнес-центр "Центральный"'
    }
    return projects[projectId] || projectId
  }
}