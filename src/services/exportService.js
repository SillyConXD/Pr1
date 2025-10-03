// Простой экспорт без XLSX (чтобы избежать ошибок)
export const exportService = {
  exportToCSV(defects, filename = 'defects.csv') {
    const headers = ['Заголовок', 'Описание', 'Статус', 'Приоритет', 'Исполнитель', 'Срок', 'Проект', 'Создал', 'Дата создания']
    
    const csvData = defects.map(defect => [
      this.escapeCsvField(defect.title),
      this.escapeCsvField(defect.description),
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
    // Простой CSV экспорт вместо Excel
    this.exportToCSV(defects, filename.replace('.xlsx', '.csv'))
  },

  escapeCsvField(field) {
    if (field === null || field === undefined) return '""'
    const stringField = String(field)
    if (stringField.includes(',') || stringField.includes('"') || stringField.includes('\n')) {
      return `"${stringField.replace(/"/g, '""')}"`
    }
    return stringField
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