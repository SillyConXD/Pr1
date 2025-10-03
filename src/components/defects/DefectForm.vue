<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <div class="modal-header">
        <h3>{{ defect?.id ? 'Редактирование дефекта' : 'Создание дефекта' }}</h3>
        <button @click="$emit('close')" class="btn-close">×</button>
      </div>

      <form @submit.prevent="handleSubmit" class="defect-form">
        <div class="form-row">
          <div class="form-group">
            <label>Заголовок *</label>
            <input 
              v-model="form.title" 
              type="text" 
              required 
              placeholder="Краткое описание дефекта"
            >
          </div>
        </div>

        <div class="form-group">
          <label>Описание</label>
          <textarea 
            v-model="form.description" 
            rows="4" 
            placeholder="Подробное описание дефекта"
          ></textarea>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Приоритет *</label>
            <select v-model="form.priority" required>
              <option value="low">Низкий</option>
              <option value="medium">Средний</option>
              <option value="high">Высокий</option>
              <option value="critical">Критический</option>
            </select>
          </div>

          <div class="form-group">
            <label>Исполнитель</label>
            <input 
              v-model="form.assignee" 
              type="text" 
              placeholder="ФИО исполнителя"
            >
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>Срок выполнения</label>
            <input 
              v-model="form.dueDate" 
              type="date"
            >
          </div>

          <div class="form-group" v-if="defect?.id">
            <label>Статус</label>
            <select v-model="form.status">
              <option value="new">Новая</option>
              <option value="in_progress">В работе</option>
              <option value="under_review">На проверке</option>
              <option value="closed">Закрыта</option>
              <option value="cancelled">Отменена</option>
            </select>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" @click="$emit('close')" class="btn-cancel">
            Отмена
          </button>
          <button type="submit" :disabled="loading" class="btn-primary">
            {{ loading ? 'Сохранение...' : (defect?.id ? 'Обновить' : 'Создать') }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useDefectsStore } from '@/stores/defects'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  defect: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'saved'])

const defectsStore = useDefectsStore()
const authStore = useAuthStore()

const form = ref({
  title: '',
  description: '',
  priority: 'medium',
  assignee: '',
  dueDate: '',
  status: 'new'
})

const loading = ref(false)

onMounted(() => {
  if (props.defect) {
    form.value = { ...props.defect }
  }
})

const handleSubmit = async () => {
  try {
    loading.value = true
    
    const defectData = {
      ...form.value,
      createdBy: authStore.user?.name || 'System',
      updatedBy: authStore.user?.name || 'System'
    }

    if (props.defect?.id) {
      await defectsStore.updateDefect(props.defect.id, defectData)
    } else {
      await defectsStore.createDefect(defectData)
    }

    emit('saved')
    emit('close')
  } catch (error) {
    console.error('Error saving defect:', error)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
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
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  border-bottom: 1px solid #ecf0f1;
}

.btn-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #7f8c8d;
}

.defect-form {
  padding: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid #ecf0f1;
}

.btn-cancel {
  background: #95a5a6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
}

.btn-cancel:hover {
  background: #7f8c8d;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column;
  }
}
</style>