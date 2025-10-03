<template>
  <div class="projects-page container">
    <div class="page-header">
      <h1>Управление проектами</h1>
      <button @click="showForm = true" class="btn btn-primary">+ Создать проект</button>
    </div>

    <div class="projects-list">
      <div v-for="project in projects" :key="project.id" class="project-card card">
        <div class="project-header">
          <h3>{{ project.name }}</h3>
          <span class="project-status active">Активный</span>
        </div>
        
        <p class="project-description">{{ project.description }}</p>
        
        <div class="project-stats">
          <div class="stat">
            <span class="stat-value">{{ getProjectDefectCount(project.id) }}</span>
            <span class="stat-label">дефектов</span>
          </div>
          <div class="stat">
            <span class="stat-value">{{ getActiveDefectCount(project.id) }}</span>
            <span class="stat-label">активных</span>
          </div>
        </div>

        <div class="project-actions">
          <button @click="editProject(project)" class="btn btn-primary btn-sm">Редактировать</button>
          <button @click="deleteProject(project.id)" class="btn btn-danger btn-sm">Удалить</button>
        </div>

        <div class="project-footer">
          <span class="manager">Менеджер: {{ project.manager || 'Не назначен' }}</span>
          <span class="created-at">Создан: {{ formatDate(project.createdAt) }}</span>
        </div>
      </div>
    </div>

    <div v-if="projects.length === 0" class="empty-state card text-center">
      <h3>Проекты не найдены</h3>
      <p>Создайте первый проект</p>
    </div>

    <!-- Форма создания/редактирования проекта -->
    <div v-if="showForm" class="modal-overlay" @click.self="closeForm">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ editingProject ? 'Редактирование проекта' : 'Создание проекта' }}</h3>
          <button @click="closeForm" class="btn-close">×</button>
        </div>
        <form @submit.prevent="saveProject">
          <div class="form-group">
            <label class="form-label">Название проекта *</label>
            <input v-model="form.name" type="text" class="form-control" required>
          </div>
          <div class="form-group">
            <label class="form-label">Описание</label>
            <textarea v-model="form.description" class="form-control" rows="3"></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Менеджер проекта</label>
            <input v-model="form.manager" type="text" class="form-control">
          </div>
          <div class="form-actions">
            <button type="button" @click="closeForm" class="btn btn-secondary">Отмена</button>
            <button type="submit" class="btn btn-primary">
              {{ editingProject ? 'Обновить' : 'Создать' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ProjectList',
  data() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}')
    return {
      projects: [],
      defects: [],
      showForm: false,
      editingProject: null,
      form: {
        name: '',
        description: '',
        manager: ''
      },
      currentUser
    }
  },
  mounted() {
    this.loadProjects()
    this.loadDefects()
  },
  methods: {
    loadProjects() {
      this.projects = JSON.parse(localStorage.getItem('defect_projects') || '[]')
    },
    loadDefects() {
      this.defects = JSON.parse(localStorage.getItem('defect_defects') || '[]')
    },
    saveProjects() {
      localStorage.setItem('defect_projects', JSON.stringify(this.projects))
    },
    getProjectDefectCount(projectId) {
      return this.defects.filter(d => d.projectId === projectId).length
    },
    getActiveDefectCount(projectId) {
      return this.defects.filter(d => 
        d.projectId === projectId && 
        d.status !== 'closed' && 
        d.status !== 'cancelled'
      ).length
    },
    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('ru-RU')
    },
    editProject(project) {
      this.editingProject = project
      this.form = { ...project }
      this.showForm = true
    },
    saveProject() {
      if (this.editingProject) {
        // Обновление существующего проекта
        const index = this.projects.findIndex(p => p.id === this.editingProject.id)
        this.projects[index] = { 
          ...this.editingProject, 
          ...this.form
        }
      } else {
        // Создание нового проекта
        const newProject = {
          id: Date.now().toString(),
          ...this.form,
          status: 'active',
          createdAt: new Date().toISOString(),
          createdBy: this.currentUser.name
        }
        this.projects.push(newProject)
      }
      
      this.saveProjects()
      this.closeForm()
    },
    deleteProject(projectId) {
      // Проверяем есть ли дефекты связанные с проектом
      const projectDefects = this.defects.filter(d => d.projectId === projectId)
      if (projectDefects.length > 0) {
        if (!confirm(`Этот проект содержит ${projectDefects.length} дефект(ов). Вы уверены, что хотите удалить проект?`)) {
          return
        }
      } else {
        if (!confirm('Вы уверены, что хотите удалить этот проект?')) {
          return
        }
      }
      
      this.projects = this.projects.filter(p => p.id !== projectId)
      this.saveProjects()
    },
    closeForm() {
      this.showForm = false
      this.editingProject = null
      this.form = {
        name: '',
        description: '',
        manager: ''
      }
    }
  }
}
</script>

<style scoped>
.projects-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 1.5rem;
}

.project-card {
  transition: transform 0.2s, box-shadow 0.2s;
}

.project-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
}

.project-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.project-header h3 {
  margin: 0;
  color: #2c3e50;
  flex: 1;
  margin-right: 1rem;
}

.project-status {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: bold;
}

.project-status.active {
  background: #d4edda;
  color: #155724;
}

.project-description {
  color: #666;
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.project-stats {
  display: flex;
  gap: 2rem;
  margin-bottom: 1rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 8px;
}

.stat {
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 1.5rem;
  font-weight: bold;
  color: #3498db;
}

.stat-label {
  font-size: 0.875rem;
  color: #666;
}

.project-actions {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.project-footer {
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

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}

@media (max-width: 768px) {
  .projects-list {
    grid-template-columns: 1fr;
  }
  
  .project-header {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .project-stats {
    flex-direction: column;
    gap: 1rem;
  }
  
  .project-footer {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style>