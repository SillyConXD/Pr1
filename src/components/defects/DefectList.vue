<template>
  <div class="defects-page container">
    <div class="page-header">
      <h1>Управление дефектами</h1>
      <button @click="showForm = true" class="btn btn-primary">+ Создать дефект</button>
    </div>

    <div class="filters card">
      <h3>Фильтры и поиск</h3>
      <div class="filters-row">
        <input v-model="search" placeholder="Поиск по названию или описанию..." class="form-control search-input">
        
        <select v-model="statusFilter" class="form-control">
          <option value="">Все статусы</option>
          <option value="new">Новая</option>
          <option value="in_progress">В работе</option>
          <option value="under_review">На проверке</option>
          <option value="closed">Закрыта</option>
        </select>

        <select v-model="priorityFilter" class="form-control">
          <option value="">Все приоритеты</option>
          <option value="low">Низкий</option>
          <option value="medium">Средний</option>
          <option value="high">Высокий</option>
          <option value="critical">Критический</option>
        </select>

        <select v-model="projectFilter" class="form-control">
          <option value="">Все проекты</option>
          <option v-for="project in projects" :key="project.id" :value="project.id">
            {{ project.name }}
          </option>
        </select>
      </div>
    </div>

    <div class="defects-list">
      <div v-for="defect in filteredDefects" :key="defect.id" class="defect-card card">
        <div class="defect-header">
          <h3>{{ defect.title }}</h3>
          <span :class="['priority-badge', defect.priority]">
            {{ getPriorityText(defect.priority) }}
          </span>
        </div>
        
        <p class="defect-description">{{ defect.description }}</p>
        
        <div class="defect-meta">
          <span :class="['status-badge', defect.status]">
            {{ getStatusText(defect.status) }}
          </span>
          <span class="assignee" v-if="defect.assignee">
            <strong>Исполнитель:</strong> {{ defect.assignee }}
          </span>
          <span class="project" v-if="getProjectName(defect.projectId)">
            <strong>Проект:</strong> {{ getProjectName(defect.projectId) }}
          </span>
          <span class="due-date" v-if="defect.dueDate">
            <strong>Срок:</strong> {{ formatDate(defect.dueDate) }}
          </span>
        </div>

        <div class="defect-actions">
          <button 
            @click="changeStatus(defect.id, 'in_progress')" 
            v-if="defect.status === 'new' && canEditDefect(defect)"
            class="btn btn-success btn-sm"
          >
            В работу
          </button>
          <button 
            @click="changeStatus(defect.id, 'under_review')" 
            v-if="defect.status === 'in_progress' && canEditDefect(defect)"
            class="btn btn-warning btn-sm"
          >
            На проверку
          </button>
          <button 
            @click="changeStatus(defect.id, 'closed')" 
            v-if="defect.status === 'under_review' && canEditDefect(defect)"
            class="btn btn-secondary btn-sm"
          >
            Закрыть
          </button>

          <button 
            @click="editDefect(defect)" 
            v-if="canEditDefect(defect)"
            class="btn btn-primary btn-sm"
          >
            Редактировать
          </button>

          <button 
            @click="showDefectDetails(defect)" 
            class="btn btn-info btn-sm"
          >
            Подробнее
          </button>

          <button 
            @click="deleteDefect(defect.id)" 
            v-if="canDeleteDefect(defect)"
            class="btn btn-danger btn-sm"
          >
            Удалить
          </button>
        </div>

        <div class="defect-footer">
          <span class="created-by">Создал: {{ defect.createdBy }}</span>
          <span class="created-at">{{ formatDate(defect.createdAt) }}</span>
        </div>
      </div>
    </div>

    <div v-if="filteredDefects.length === 0" class="empty-state card text-center">
      <h3>Дефекты не найдены</h3>
      <p>Создайте первый дефект или измените параметры фильтрации</p>
    </div>

    <!-- Форма создания/редактирования дефекта -->
    <div v-if="showForm" class="modal-overlay" @click.self="closeForm">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ editingDefect ? 'Редактирование дефекта' : 'Создание дефекта' }}</h3>
          <button @click="closeForm" class="btn-close">×</button>
        </div>
        <form @submit.prevent="saveDefect">
          <div class="form-group">
            <label class="form-label">Заголовок *</label>
            <input v-model="form.title" type="text" class="form-control" required>
          </div>
          <div class="form-group">
            <label class="form-label">Описание</label>
            <textarea v-model="form.description" class="form-control" rows="3"></textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Приоритет</label>
              <select v-model="form.priority" class="form-control">
                <option value="low">Низкий</option>
                <option value="medium">Средний</option>
                <option value="high">Высокий</option>
                <option value="critical">Критический</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Исполнитель</label>
              <input v-model="form.assignee" type="text" class="form-control">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Срок выполнения</label>
            <input v-model="form.dueDate" type="date" class="form-control">
          </div>
          <div class="form-group">
            <label class="form-label">Проект *</label>
            <select v-model="form.projectId" class="form-control" required>
              <option value="">Выберите проект</option>
              <option v-for="project in projects" :key="project.id" :value="project.id">
                {{ project.name }}
              </option>
            </select>
          </div>
          <div class="form-actions">
            <button type="button" @click="closeForm" class="btn btn-secondary">Отмена</button>
            <button type="submit" class="btn btn-primary">
              {{ editingDefect ? 'Обновить' : 'Создать' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Детали дефекта -->
    <div v-if="selectedDefect" class="modal-overlay" @click.self="selectedDefect = null">
      <div class="modal-content large">
        <div class="modal-header">
          <h3>{{ selectedDefect.title }}</h3>
          <button @click="selectedDefect = null" class="btn-close">×</button>
        </div>
        
        <div class="defect-details">
          <div class="detail-section">
            <h4>Описание</h4>
            <p>{{ selectedDefect.description }}</p>
          </div>
          
          <div class="detail-row">
            <div class="detail-item">
              <strong>Приоритет:</strong>
              <span :class="['priority-badge', selectedDefect.priority]">
                {{ getPriorityText(selectedDefect.priority) }}
              </span>
            </div>
            <div class="detail-item">
              <strong>Статус:</strong>
              <span :class="['status-badge', selectedDefect.status]">
                {{ getStatusText(selectedDefect.status) }}
              </span>
            </div>
            <div class="detail-item">
              <strong>Исполнитель:</strong>
              <span>{{ selectedDefect.assignee || 'Не назначен' }}</span>
            </div>
            <div class="detail-item">
              <strong>Проект:</strong>
              <span>{{ getProjectName(selectedDefect.projectId) || 'Неизвестный проект' }}</span>
            </div>
            <div class="detail-item">
              <strong>Срок выполнения:</strong>
              <span>{{ selectedDefect.dueDate ? formatDate(selectedDefect.dueDate) : 'Не указан' }}</span>
            </div>
          </div>

          <!-- Комментарии -->
          <div class="detail-section">
            <h4>Комментарии ({{ selectedDefect.comments?.length || 0 }})</h4>
            <div v-if="selectedDefect.comments?.length" class="comments-list">
              <div v-for="comment in selectedDefect.comments" :key="comment.id" class="comment">
                <div class="comment-header">
                  <strong>{{ comment.author }}</strong>
                  <span class="comment-date">{{ formatDate(comment.timestamp) }}</span>
                </div>
                <p class="comment-text">{{ comment.text }}</p>
              </div>
            </div>
            <div v-else class="no-comments">
              <p>Комментариев пока нет</p>
            </div>

            <!-- Форма добавления комментария -->
            <div class="add-comment" v-if="canEditDefect(selectedDefect)">
              <textarea v-model="newComment" placeholder="Добавить комментарий..." class="form-control" rows="3"></textarea>
              <button @click="addCommentToDefect" class="btn btn-primary mt-2" :disabled="!newComment.trim()">
                Добавить комментарий
              </button>
            </div>
          </div>

          <!-- История изменений -->
          <div class="detail-section">
            <h4>История изменений</h4>
            <div class="history-list">
              <div v-for="item in selectedDefect.history || []" :key="item.timestamp" class="history-item">
                <div class="history-header">
                  <strong>{{ item.user }}</strong>
                  <span class="history-date">{{ formatDate(item.timestamp) }}</span>
                </div>
                <p class="history-action">{{ getHistoryActionText(item.action) }}</p>
                <div v-if="item.changes" class="history-changes">
                  <div v-for="(change, field) in item.changes" :key="field" class="change">
                    <strong>{{ getFieldName(field) }}:</strong>
                    {{ getFieldValue(field, change.from) }} → {{ getFieldValue(field, change.to) }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DefectList',
  data() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}')
    return {
      defects: [],
      projects: [],
      search: '',
      statusFilter: '',
      priorityFilter: '',
      projectFilter: '',
      showForm: false,
      editingDefect: null,
      selectedDefect: null,
      newComment: '',
      form: {
        title: '',
        description: '',
        priority: 'medium',
        assignee: '',
        dueDate: '',
        projectId: ''
      },
      currentUser
    }
  },
  computed: {
    filteredDefects() {
      let filtered = this.defects

      if (this.search) {
        const searchLower = this.search.toLowerCase()
        filtered = filtered.filter(d => 
          d.title.toLowerCase().includes(searchLower) ||
          d.description.toLowerCase().includes(searchLower) ||
          (d.assignee && d.assignee.toLowerCase().includes(searchLower))
        )
      }

      if (this.statusFilter) {
        filtered = filtered.filter(d => d.status === this.statusFilter)
      }

      if (this.priorityFilter) {
        filtered = filtered.filter(d => d.priority === this.priorityFilter)
      }

      if (this.projectFilter) {
        filtered = filtered.filter(d => d.projectId === this.projectFilter)
      }

      return filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }
  },
  mounted() {
    this.loadDefects()
    this.loadProjects()
  },
  methods: {
    loadDefects() {
      this.defects = JSON.parse(localStorage.getItem('defect_defects') || '[]')
    },
    loadProjects() {
      this.projects = JSON.parse(localStorage.getItem('defect_projects') || '[]')
      if (this.projects.length > 0 && !this.form.projectId) {
        this.form.projectId = this.projects[0].id
      }
    },
    saveDefects() {
      localStorage.setItem('defect_defects', JSON.stringify(this.defects))
    },
    getProjectName(projectId) {
      const project = this.projects.find(p => p.id === projectId)
      return project ? project.name : ''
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
    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('ru-RU')
    },
    canEditDefect(defect) {
      // Менеджер может редактировать все
      if (this.currentUser.role === 'manager') return true
      // Инженер может редактировать назначенные ему дефекты или свои
      if (this.currentUser.role === 'engineer') {
        return defect.assignee === this.currentUser.name || defect.createdBy === this.currentUser.name
      }
      return false
    },
    canDeleteDefect(defect) {
      // Только менеджер может удалять
      return this.currentUser.role === 'manager'
    },
    editDefect(defect) {
      this.editingDefect = defect
      this.form = { ...defect }
      this.showForm = true
    },
    saveDefect() {
      if (this.editingDefect) {
        // Обновление существующего дефекта
        const index = this.defects.findIndex(d => d.id === this.editingDefect.id)
        const historyItem = {
          action: 'updated',
          timestamp: new Date().toISOString(),
          user: this.currentUser.name,
          changes: this.getChanges(this.editingDefect, this.form)
        }
        
        this.defects[index] = { 
          ...this.editingDefect, 
          ...this.form,
          updatedAt: new Date().toISOString(),
          history: [...(this.editingDefect.history || []), historyItem]
        }
      } else {
        // Создание нового дефекта
        const newDefect = {
          id: Date.now().toString(),
          ...this.form,
          status: 'new',
          createdBy: this.currentUser.name,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          comments: [],
          history: [{
            action: 'created',
            timestamp: new Date().toISOString(),
            user: this.currentUser.name,
            changes: { status: 'Новая' }
          }]
        }
        this.defects.push(newDefect)
      }
      
      this.saveDefects()
      this.closeForm()
    },
    getChanges(oldDefect, newDefect) {
      const changes = {}
      Object.keys(newDefect).forEach(key => {
        if (oldDefect[key] !== newDefect[key]) {
          changes[key] = { 
            from: this.getFieldValue(key, oldDefect[key]), 
            to: this.getFieldValue(key, newDefect[key]) 
          }
        }
      })
      return changes
    },
    getFieldValue(field, value) {
      if (!value) return 'Не указано'
      
      switch (field) {
        case 'status':
          return this.getStatusText(value)
        case 'priority':
          return this.getPriorityText(value)
        case 'projectId':
          return this.getProjectName(value) || value
        case 'dueDate':
          return value ? this.formatDate(value) : 'Не указан'
        default:
          return value
      }
    },
    changeStatus(defectId, newStatus) {
      const defect = this.defects.find(d => d.id === defectId)
      if (defect) {
        const oldStatus = defect.status
        defect.status = newStatus
        defect.updatedAt = new Date().toISOString()
        
        // Добавляем запись в историю
        const historyItem = {
          action: 'updated',
          timestamp: new Date().toISOString(),
          user: this.currentUser.name,
          changes: { 
            status: { 
              from: this.getStatusText(oldStatus), 
              to: this.getStatusText(newStatus) 
            } 
          }
        }
        defect.history = [...(defect.history || []), historyItem]
        
        this.saveDefects()
      }
    },
    deleteDefect(defectId) {
      if (confirm('Вы уверены, что хотите удалить этот дефект?')) {
        this.defects = this.defects.filter(d => d.id !== defectId)
        this.saveDefects()
      }
    },
    showDefectDetails(defect) {
      this.selectedDefect = defect
      this.newComment = ''
    },
    addCommentToDefect() {
      if (!this.newComment.trim()) return
      
      const defect = this.defects.find(d => d.id === this.selectedDefect.id)
      if (defect) {
        const newComment = {
          id: Date.now().toString(),
          text: this.newComment,
          author: this.currentUser.name,
          timestamp: new Date().toISOString()
        }
        
        defect.comments = [...(defect.comments || []), newComment]
        defect.updatedAt = new Date().toISOString()
        
        this.saveDefects()
        this.newComment = ''
        // Обновляем выбранный дефект для отображения
        this.selectedDefect = { ...defect }
      }
    },
    getHistoryActionText(action) {
      const texts = {
        created: 'Дефект создан',
        updated: 'Изменения внесены'
      }
      return texts[action] || action
    },
    getFieldName(field) {
      const names = {
        status: 'Статус',
        priority: 'Приоритет',
        assignee: 'Исполнитель',
        dueDate: 'Срок выполнения',
        title: 'Заголовок',
        description: 'Описание',
        projectId: 'Проект'
      }
      return names[field] || field
    },
    closeForm() {
      this.showForm = false
      this.editingDefect = null
      this.form = {
        title: '',
        description: '',
        priority: 'medium',
        assignee: '',
        dueDate: '',
        projectId: this.projects[0]?.id || ''
      }
    }
  }
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.filters {
  margin-bottom: 2rem;
}

.filters h3 {
  margin-bottom: 1rem;
  color: #2c3e50;
}

.filters-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 1rem;
  align-items: end;
}

.defects-list {
  display: grid;
  gap: 1.5rem;
}

.defect-card {
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
}

.defect-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
}

.defect-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.defect-header h3 {
  margin: 0;
  color: #2c3e50;
  flex: 1;
  margin-right: 1rem;
}

.priority-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: bold;
  text-transform: uppercase;
}

.priority-badge.low {
  background: #d4edda;
  color: #155724;
}

.priority-badge.medium {
  background: #fff3cd;
  color: #856404;
}

.priority-badge.high {
  background: #f8d7da;
  color: #721c24;
}

.priority-badge.critical {
  background: #dc3545;
  color: white;
}

.defect-description {
  color: #666;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.defect-meta {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: bold;
}

.status-badge.new {
  background: #e3f2fd;
  color: #1565c0;
}

.status-badge.in_progress {
  background: #fff3e0;
  color: #ef6c00;
}

.status-badge.under_review {
  background: #e8f5e8;
  color: #2e7d32;
}

.status-badge.closed {
  background: #f5f5f5;
  color: #666;
}

.assignee, .due-date {
  font-size: 0.875rem;
  color: #666;
}

.defect-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.btn-sm {
  padding: 0.4rem 0.8rem;
  font-size: 0.8rem;
}

.btn-warning {
  background: #ffc107;
  color: #212529;
}

.btn-warning:hover {
  background: #e0a800;
}

.btn-info {
  background: #17a2b8;
  color: white;
}

.btn-info:hover {
  background: #138496;
}

.defect-footer {
  display: flex;
  justify-content: space-between;
  font-size: 0.875rem;
  color: #999;
  border-top: 1px solid #eee;
  padding-top: 0.5rem;
}

.empty-state {
  padding: 3rem;
  text-align: center;
  color: #666;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content.large {
  max-width: 800px;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.btn-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #999;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}

.detail-section {
  border-bottom: 1px solid #eee;
  padding-bottom: 1rem;
}

.detail-section:last-child {
  border-bottom: none;
}

.detail-section h4 {
  margin-bottom: 1rem;
  color: #2c3e50;
}

.detail-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.comment {
  border: 1px solid #eee;
  border-radius: 4px;
  padding: 1rem;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
}

.comment-date {
  font-size: 0.875rem;
  color: #666;
}

.comment-text {
  margin: 0;
}

.no-comments {
  text-align: center;
  color: #666;
  font-style: italic;
  padding: 1rem;
}

.add-comment {
  margin-top: 1rem;
}


.history-item {
  border-left: 3px solid #3498db;
  padding-left: 1rem;
  margin-bottom: 1rem;
}

.history-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.25rem;
}

.history-date {
  font-size: 0.875rem;
  color: #666;
}

.history-changes {
  background: #f8f9fa;
  padding: 0.5rem;
  border-radius: 4px;
  margin-top: 0.5rem;
}

.change {
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .filters-row {
    grid-template-columns: 1fr;
  }
  
  .defect-header {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .defect-actions {
    flex-direction: column;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .detail-row {
    grid-template-columns: 1fr;
  }
  
  .history-header {
    flex-direction: column;
    gap: 0.25rem;
  }
}
</style>