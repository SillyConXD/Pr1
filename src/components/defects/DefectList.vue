<template>
  <div class="defect-list container">
    <div class="page-header">
      <h1>Управление дефектами</h1>
      <button @click="showCreateForm = true" class="btn btn-primary" v-if="checkPermission('write')">
        + Создать дефект
      </button>
    </div>

    <div class="filters-card card">
      <div class="filters-row">
        <input 
          v-model="filters.search" 
          @input="applyFilters" 
          placeholder="Поиск дефектов..." 
          class="form-control"
        >
        
        <select v-model="filters.status" @change="applyFilters" class="form-control">
          <option value="">Все статусы</option>
          <option value="new">Новая</option>
          <option value="in_progress">В работе</option>
          <option value="under_review">На проверке</option>
          <option value="closed">Закрыта</option>
          <option value="cancelled">Отменена</option>
        </select>

        <select v-model="filters.priority" @change="applyFilters" class="form-control">
          <option value="">Все приоритеты</option>
          <option value="low">Низкий</option>
          <option value="medium">Средний</option>
          <option value="high">Высокий</option>
          <option value="critical">Критический</option>
        </select>
      </div>
    </div>

    <div class="defects-grid">
      <div 
        v-for="defect in defects" 
        :key="defect.id" 
        class="defect-card card"
        @click="selectDefect(defect)"
      >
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
          <span class="assignee" v-if="defect.assignee">{{ defect.assignee }}</span>
          <span class="due-date" v-if="defect.dueDate">{{ formatDate(defect.dueDate) }}</span>
        </div>

        <div class="defect-footer">
          <span class="created-by">Создал: {{ defect.createdBy }}</span>
          <span class="created-at">{{ formatDate(defect.createdAt) }}</span>
        </div>
      </div>
    </div>

    <div v-if="defects.length === 0" class="empty-state card text-center">
      <h3>Дефекты не найдены</h3>
      <p>Создайте первый дефект или измените параметры фильтрации</p>
    </div>

    <!-- Форма создания дефекта -->
    <div v-if="showCreateForm" class="modal-overlay" @click.self="showCreateForm = false">
      <div class="modal-content">
        <h3>Создание дефекта</h3>
        <form @submit.prevent="createNewDefect">
          <div class="form-group">
            <label class="form-label">Заголовок *</label>
            <input v-model="newDefect.title" type="text" class="form-control" required>
          </div>
          <div class="form-group">
            <label class="form-label">Описание</label>
            <textarea v-model="newDefect.description" class="form-control" rows="3"></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Приоритет</label>
            <select v-model="newDefect.priority" class="form-control">
              <option value="low">Низкий</option>
              <option value="medium">Средний</option>
              <option value="high">Высокий</option>
              <option value="critical">Критический</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Исполнитель</label>
            <input v-model="newDefect.assignee" type="text" class="form-control">
          </div>
          <div class="form-actions">
            <button type="button" @click="showCreateForm = false" class="btn btn-secondary">Отмена</button>
            <button type="submit" class="btn btn-primary">Создать</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useDefectsStore } from '@/stores/defects'
import { useAuthStore } from '@/stores/auth'

export default {
  name: 'DefectList',
  setup() {
    const defectsStore = useDefectsStore()
    const authStore = useAuthStore()
    
    const showCreateForm = ref(false)
    const newDefect = ref({
      title: '',
      description: '',
      priority: 'medium',
      assignee: '',
      createdBy: authStore.user?.name || 'Пользователь'
    })

    const filters = ref({
      search: '',
      status: '',
      priority: ''
    })

    onMounted(() => {
      defectsStore.loadDefects()
    })

    const defects = computed(() => defectsStore.getDefects)

    const applyFilters = () => {
      defectsStore.setFilters(filters.value)
    }

    const getPriorityText = (priority) => {
      const texts = {
        low: 'Низкий',
        medium: 'Средний',
        high: 'Высокий',
        critical: 'Критический'
      }
      return texts[priority] || priority
    }

    const getStatusText = (status) => {
      const texts = {
        new: 'Новая',
        in_progress: 'В работе',
        under_review: 'На проверке',
        closed: 'Закрыта',
        cancelled: 'Отменена'
      }
      return texts[status] || status
    }

    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('ru-RU')
    }

    const selectDefect = (defect) => {
      defectsStore.currentDefect = defect
      // В будущем можно добавить страницу деталей
      console.log('Selected defect:', defect)
    }

    const createNewDefect = async () => {
      try {
        await defectsStore.createDefect({
          ...newDefect.value,
          createdBy: authStore.user?.name
        })
        showCreateForm.value = false
        newDefect.value = {
          title: '',
          description: '',
          priority: 'medium',
          assignee: '',
          createdBy: authStore.user?.name
        }
      } catch (error) {
        console.error('Error creating defect:', error)
      }
    }

    const checkPermission = (permission) => {
      return authStore.checkPermission(permission)
    }

    return {
      defects,
      filters,
      showCreateForm,
      newDefect,
      applyFilters,
      getPriorityText,
      getStatusText,
      formatDate,
      selectDefect,
      createNewDefect,
      checkPermission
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

.filters-card {
  margin-bottom: 2rem;
}

.filters-row {
  display: grid;
  grid-template-columns: 1fr auto auto;
  gap: 1rem;
  align-items: center;
}

.defects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.defect-card {
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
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
  flex: 1;
  margin-right: 1rem;
  color: #2c3e50;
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
  gap: 0.5rem;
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

.status-badge.cancelled {
  background: #f5f5f5;
  color: #999;
}

.assignee, .due-date {
  font-size: 0.875rem;
  color: #666;
  background: #f8f9fa;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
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

.modal-content h3 {
  margin-bottom: 1.5rem;
  color: #2c3e50;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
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
  
  .defects-grid {
    grid-template-columns: 1fr;
  }
  
  .defect-header {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style>