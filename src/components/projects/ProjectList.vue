<template>
  <div class="projects-container container">
    <div class="page-header">
      <h1>Управление проектами</h1>
    </div>

    <div class="projects-grid">
      <div class="project-card card">
        <h3>ЖК "Северный"</h3>
        <p>Многоэтажный жилой комплекс в северной части города</p>
        <div class="project-info">
          <span class="status active">Активный</span>
          <span class="manager">Менеджер: Иванов Алексей</span>
        </div>
      </div>

      <div class="project-card card">
        <h3>Бизнес-центр "Центральный"</h3>
        <p>Офисный комплекс класса А в центре города</p>
        <div class="project-info">
          <span class="status active">Активный</span>
          <span class="manager">Менеджер: Иванов Алексей</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ProjectList'
}
</script>

<style scoped>
.projects-grid {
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

.project-card h3 {
  color: #2c3e50;
  margin-bottom: 1rem;
}

.project-card p {
  color: #666;
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.project-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: bold;
}

.status.active {
  background: #d4edda;
  color: #155724;
}

.manager {
  font-size: 0.875rem;
  color: #666;
}

@media (max-width: 768px) {
  .projects-grid {
    grid-template-columns: 1fr;
  }
  
  .project-info {
    flex-direction: column;
    gap: 0.5rem;
    align-items: flex-start;
  }
}
</style>