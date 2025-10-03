<template>
  <footer class="app-footer">
    <div class="container">
      <div class="footer-content">
        <p>&copy; 2024 Система управления дефектами. Все права защищены.</p>
        <p>Версия 1.0.0</p>
      </div>
    </div>
  </footer>
</template>

<script>
export default {
  name: 'Footer'
}
</script>

<style scoped>
.app-footer {
  background: #34495e;
  color: white;
  padding: 1rem 0;
  text-align: center;
  margin-top: auto;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

@media (max-width: 768px) {
  .footer-content {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style>