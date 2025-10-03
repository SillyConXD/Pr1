    <template>
  <div class="reports-page container">
    <div class="page-header">
      <h1>Аналитические отчеты</h1>
      <div class="export-buttons">
        <button @click="exportToCSV" class="btn btn-secondary">Экспорт в CSV</button>
        <button @click="exportToExcel" class="btn btn-secondary">Экспорт в Excel</button>
      </div>
    </div>

    <!-- Общая статистика -->
    <div class="stats-grid">
      <div class="stat-card card">
        <div class="stat-icon">📊</div>
        <div class="stat-value">{{ stats.totalDefects }}</div>
        <div class="stat-label">Всего дефектов</div>
      </div>

      <div class="stat-card card">
        <div class="stat-icon">🚨</div>
        <div class="stat-value">{{ stats.activeDefects }}</div>
        <div class="stat-label">Активных дефектов</div>
      </div>

      <div class="stat-card card">
        <div class="stat-icon">⏱️</div>
        <div class="stat-value">{{ stats.avgResolutionTime }}д</div>
        <div class="stat-label">Среднее время решения</div>
      </div>

      <div class="stat-card card">
        <div class="stat-icon">✅</div>
        <div class="stat-value">{{ stats.resolutionRate }}%</div>
        <div class="stat-label">Эффективность решения</div>
      </div>
    </div>

    <!-- Графики распределения -->
    <div class="charts-row">
      <!-- Распределение по статусам -->
      <div class="chart-card card">
        <h3>Распределение по статусам</h3>
        <div class="chart-container">
          <div v-for="(count, status) in stats.byStatus" :key="status" class="chart-item">
            <div class="chart-label">
              <span class="status-color" :class="status"></span>
              {{ getStatusText(status) }}
            </div>
            <div class="chart-bar">
              <div 
                :class="['bar-fill', status]" 
                :style="{ width: getPercentage(count, stats.totalDefects) + '%' }"
              >
                <span class="bar-value">{{ count }}</span>
              </div>
            </div>
            <div class="chart-percentage">{{ getPercentage(count, stats.totalDefects) }}%</div>
          </div>
        </div>
      </div>

      <!-- Распределение по приоритетам -->
      <div class="chart-card card">
        <h3>Распределение по приоритетам</h3>
        <div class="chart-container">
          <div v-for="(count, priority) in stats.byPriority" :key="priority" class="chart-item">
            <div class="chart-label">
              <span class="priority-color" :class="priority"></span>
              {{ getPriorityText(priority) }}
            </div>
            <div class="chart-bar">
              <div 
                :class="['bar-fill', priority]" 
                :style="{ width: getPercentage(count, stats.totalDefects) + '%' }"
              >
                <span class="bar-value">{{ count }}</span>
              </div>
            </div>
            <div class="chart-percentage">{{ getPercentage(count, stats.totalDefects) }}%</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Статистика по проектам -->
    <div class="projects-stats card">
      <h3>Статистика по проектам</h3>
      <div class="projects-grid">
        <div v-for="project in stats.projects" :key="project.id" class="project-stat">
          <h4>{{ project.name }}</h4>
          <div class="project-numbers">
            <div class="project-number">
              <span class="number">{{ project.totalDefects }}</span>
              <span class="label">всего</span>
            </div>
            <div class="project-number">
              <span class="number">{{ project.activeDefects }}</span>
              <span class="label">активных</span>
            </div>
            <div class="project-number">
              <span class="number">{{ project.completionRate }}%</span>
              <span class="label">завершено</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Таблица последних дефектов -->
    <div class="recent-defects card">
      <div class="section-header">
        <h3>Последние дефекты</h3>
        <span class="badge">{{ stats.recentDefects.length }}</span>
      </div>
      <div class="defects-table">
        <div class="table-header">
          <div class="col-title">Заголовок</div>
          <div class="col-status">Статус</div>
          <div class="col-priority">Приоритет</div>
          <div class="col-assignee">Исполнитель</div>
          <div class="col-date">Дата создания</div>
        </div>
        <div class="table-body">
          <div v-for="defect in stats.recentDefects" :key="defect.id" class="table-row">
            <div class="col-title">{{ defect.title }}</div>
            <div class="col-status">
              <span :class="['status-badge', defect.status]">
                {{ getStatusText(defect.status) }}
              </span>
            </div>
            <div class="col-priority">
              <span :class="['priority-badge', defect.priority]">
                {{ getPriorityText(defect.priority) }}
              </span>
            </div>
            <div class="col-assignee">{{ defect.assignee || '—' }}</div>
            <div class="col-date">{{ formatDate(defect.createdAt) }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Статистика по исполнителям -->
    <div class="assignee-stats card" v-if="stats.byAssignee && Object.keys(stats.byAssignee).length > 0">
      <h3>Нагрузка по исполнителям</h3>
      <div class="assignee-list">
        <div v-for="(count, assignee) in stats.byAssignee" :key="assignee" class="assignee-item">
          <div class="assignee-info">
            <span class="assignee-name">{{ assignee }}</span>
            <span class="assignee-count">{{ count }} дефект(ов)</span>
          </div>
          <div class="progress-bar">
            <div 
              class="progress-fill" 
              :style="{ width: getPercentage(count, Math.max(...Object.values(stats.byAssignee))) + '%' }"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Reports',
  data() {
    return {
      stats: {
        totalDefects: 0,
        activeDefects: 0,
        avgResolutionTime: 0,
        resolutionRate: 0,
        byStatus: {},
        byPriority: {},
        byAssignee: {},
        projects: [],
        recentDefects: []
      }
    }
  },
  mounted() {
    this.loadStats()
  },
  methods: {
    loadStats() {
      const defects = JSON.parse(localStorage.getItem('defect_defects') || '[]')
      const projects = JSON.parse(localStorage.getItem('defect_projects') || '[]')
      
      this.stats = {
        totalDefects: defects.length,
        activeDefects: defects.filter(d => 
          d.status !== 'closed' && d.status !== 'cancelled'
        ).length,
        avgResolutionTime: this.calculateAvgResolutionTime(defects),
        resolutionRate: this.calculateResolutionRate(defects),
        byStatus: this.groupByStatus(defects),
        byPriority: this.groupByPriority(defects),
        byAssignee: this.groupByAssignee(defects),
        projects: this.calculateProjectStats(defects, projects),
        recentDefects: defects
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          .slice(0, 10)
      }
    },
    calculateAvgResolutionTime(defects) {
      const closedDefects = defects.filter(d => d.status === 'closed')
      if (closedDefects.length === 0) return 0
      
      const totalTime = closedDefects.reduce((sum, defect) => {
        const created = new Date(defect.createdAt)
        const updated = new Date(defect.updatedAt || defect.createdAt)
        return sum + (updated - created) / (1000 * 60 * 60 * 24) // дни
      }, 0)
      
      return Math.round(totalTime / closedDefects.length)
    },
    calculateResolutionRate(defects) {
      const total = defects.length
      const resolved = defects.filter(d => d.status === 'closed').length
      return total > 0 ? Math.round((resolved / total) * 100) : 0
    },
    groupByStatus(defects) {
      return defects.reduce((acc, defect) => {
        acc[defect.status] = (acc[defect.status] || 0) + 1
        return acc
      }, {})
    },
    groupByPriority(defects) {
      return defects.reduce((acc, defect) => {
        acc[defect.priority] = (acc[defect.priority] || 0) + 1
        return acc
      }, {})
    },
    groupByAssignee(defects) {
      return defects.reduce((acc, defect) => {
        if (defect.assignee) {
          acc[defect.assignee] = (acc[defect.assignee] || 0) + 1
        }
        return acc
      }, {})
    },
    calculateProjectStats(defects, projects) {
      return projects.map(project => {
        const projectDefects = defects.filter(d => d.projectId === project.id)
        const activeDefects = projectDefects.filter(d => 
          d.status !== 'closed' && d.status !== 'cancelled'
        ).length
        const completionRate = projectDefects.length > 0 
          ? Math.round(((projectDefects.length - activeDefects) / projectDefects.length) * 100)
          : 0

        return {
          id: project.id,
          name: project.name,
          totalDefects: projectDefects.length,
          activeDefects: activeDefects,
          completionRate: completionRate
        }
      })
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
    getPercentage(value, total) {
      return total > 0 ? Math.round((value / total) * 100) : 0
    },
    formatDate(dateString) {
      return new Date(dateString).toLocaleDateString('ru-RU')
    },
    exportToCSV() {
      const defects = JSON.parse(localStorage.getItem('defect_defects') || '[]')
      const projects = JSON.parse(localStorage.getItem('defect_projects') || '[]')
      
      const headers = ['Заголовок', 'Описание', 'Статус', 'Приоритет', 'Исполнитель', 'Проект', 'Создал', 'Дата создания', 'Срок выполнения']
      
      const csvData = defects.map(defect => {
        const project = projects.find(p => p.id === defect.projectId)
        return [
          this.escapeCsvField(defect.title),
          this.escapeCsvField(defect.description),
          this.getStatusText(defect.status),
          this.getPriorityText(defect.priority),
          defect.assignee || 'Не назначен',
          project ? project.name : 'Неизвестный проект',
          defect.createdBy,
          this.formatDate(defect.createdAt),
          defect.dueDate ? this.formatDate(defect.dueDate) : 'Не указан'
        ]
      })

      const csvContent = [headers, ...csvData]
        .map(row => row.join(','))
        .join('\n')

      this.downloadFile(csvContent, 'отчет_дефекты.csv', 'text/csv;charset=utf-8;')
    },
    exportToExcel() {
      // Используем CSV как простую альтернативу Excel
      this.exportToCSV()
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

.export-buttons {
  display: flex;
  gap: 1rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  text-align: center;
  padding: 2rem 1rem;
  transition: transform 0.2s;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-icon {
  font-size: 2rem;
  margin-bottom: 1rem;
}

.stat-value {
  font-size: 2.5rem;
  font-weight: bold;
  color: #3498db;
  margin-bottom: 0.5rem;
}

.stat-label {
  color: #666;
  font-size: 0.9rem;
  font-weight: 500;
}

.charts-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  margin-bottom: 2rem;
}

.chart-card {
  padding: 1.5rem;
}

.chart-card h3 {
  margin-bottom: 1.5rem;
  color: #2c3e50;
  text-align: center;
}



.chart-item {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.chart-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 120px;
  font-size: 0.9rem;
  font-weight: 500;
}

.status-color, .priority-color {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  display: inline-block;
}

.status-color.new { background: #e3f2fd; }
.status-color.in_progress { background: #fff3e0; }
.status-color.under_review { background: #e8f5e8; }
.status-color.closed { background: #f5f5f5; }
.status-color.cancelled { background: #e2e3e5; }

.priority-color.low { background: #d4edda; }
.priority-color.medium { background: #fff3cd; }
.priority-color.high { background: #f8d7da; }
.priority-color.critical { background: #dc3545; }

.chart-bar {
  flex: 1;
  background: #f8f9fa;
  border-radius: 10px;
  height: 20px;
  overflow: hidden;
  position: relative;
}

.bar-fill {
  height: 100%;
  border-radius: 10px;
  transition: width 0.5s ease;
  position: relative;
  min-width: 30px;
}

.bar-fill.new { background: #e3f2fd; }
.bar-fill.in_progress { background: #fff3e0; }
.bar-fill.under_review { background: #e8f5e8; }
.bar-fill.closed { background: #f5f5f5; }
.bar-fill.cancelled { background: #e2e3e5; }

.bar-fill.low { background: #d4edda; }
.bar-fill.medium { background: #fff3cd; }
.bar-fill.high { background: #f8d7da; }
.bar-fill.critical { background: #dc3545; }

.bar-value {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.7rem;
  font-weight: bold;
  color: #333;
}

.chart-percentage {
  width: 40px;
  text-align: right;
  font-size: 0.8rem;
  font-weight: bold;
  color: #666;
}

.projects-stats {
  margin-bottom: 2rem;
}

.projects-stats h3 {
  margin-bottom: 1.5rem;
  color: #2c3e50;
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.project-stat {
  border: 1px solid #eee;
  border-radius: 8px;
  padding: 1.5rem;
  text-align: center;
  transition: transform 0.2s;
}

.project-stat:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.1);
}

.project-stat h4 {
  margin-bottom: 1rem;
  color: #2c3e50;
}

.project-numbers {
  display: flex;
  justify-content: space-around;
}

.project-number {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.project-number .number {
  font-size: 1.5rem;
  font-weight: bold;
  color: #3498db;
}

.project-number .label {
  font-size: 0.8rem;
  color: #666;
  margin-top: 0.25rem;
}

.recent-defects {
  margin-bottom: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-header h3 {
  margin: 0;
  color: #2c3e50;
}

.badge {
  background: #3498db;
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: bold;
}

.defects-table {
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
}

.table-header {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
  background: #f8f9fa;
  padding: 1rem;
  font-weight: bold;
  color: #666;
  border-bottom: 1px solid #eee;
}

.table-body {
  max-height: 400px;
  overflow-y: auto;
}

.table-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
  padding: 1rem;
  border-bottom: 1px solid #eee;
  align-items: center;
}

.table-row:last-child {
  border-bottom: none;
}

.table-row:hover {
  background: #f8f9fa;
}

.col-title {
  font-weight: 500;
}

.assignee-stats {
  margin-bottom: 2rem;
}

.assignee-stats h3 {
  margin-bottom: 1.5rem;
  color: #2c3e50;
}

.assignee-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border: 1px solid #eee;
  border-radius: 8px;
}

.assignee-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex: 1;
}

.assignee-name {
  font-weight: 500;
}

.assignee-count {
  color: #666;
  font-size: 0.9rem;
}

.progress-bar {
  width: 200px;
  height: 8px;
  background: #f8f9fa;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3498db, #2ecc71);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.status-badge, .priority-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: bold;
  display: inline-block;
}

.status-badge.new { background: #e3f2fd; color: #1565c0; }
.status-badge.in_progress { background: #fff3e0; color: #ef6c00; }
.status-badge.under_review { background: #e8f5e8; color: #2e7d32; }
.status-badge.closed { background: #f5f5f5; color: #666; }

.priority-badge.low { background: #d4edda; color: #155724; }
.priority-badge.medium { background: #fff3cd; color: #856404; }
.priority-badge.high { background: #f8d7da; color: #721c24; }
.priority-badge.critical { background: #dc3545; color: white; }

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .export-buttons {
    flex-direction: column;
  }
  
  .charts-row {
    grid-template-columns: 1fr;
  }
  
  .chart-item {
    flex-direction: column;
    align-items: stretch;
    gap: 0.5rem;
  }
  
  .chart-label {
    width: auto;
  }
  
  .table-header,
  .table-row {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
  
  .projects-grid {
    grid-template-columns: 1fr;
  }
  
  .project-numbers {
    flex-direction: column;
    gap: 1rem;
  }
  
  .assignee-item {
    flex-direction: column;
    align-items: stretch;
  }
  
  .progress-bar {
    width: 100%;
  }
}
</style>