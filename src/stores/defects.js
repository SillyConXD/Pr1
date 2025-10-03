import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { defectsService, DEFECT_STATUS, DEFECT_PRIORITY } from '@/services/defectsService.js'

export const useDefectsStore = defineStore('defects', () => {
  const defects = ref([])
  const currentDefect = ref(null)
  const filters = ref({
    search: '',
    status: '',
    priority: '',
    projectId: '',
    sortBy: 'createdAt',
    sortOrder: 'desc'
  })

  const getDefects = computed(() => {
    return defectsService.getDefects(filters.value)
  })

  const loadDefects = () => {
    defects.value = defectsService.getDefects(filters.value)
  }

  const setFilters = (newFilters) => {
    filters.value = { ...filters.value, ...newFilters }
    loadDefects()
  }

  const createDefect = async (defectData) => {
    const newDefect = defectsService.createDefect(defectData)
    loadDefects() // Перезагружаем список
    return newDefect
  }

  const updateDefect = async (id, updates, user) => {
    const updatedDefect = defectsService.updateDefect(id, updates, user)
    loadDefects()
    return updatedDefect
  }

  const deleteDefect = async (id) => {
    await defectsService.deleteDefect(id)
    loadDefects()
  }

  const addComment = async (defectId, commentData) => {
    const updatedDefect = defectsService.addComment(defectId, commentData)
    loadDefects()
    return updatedDefect
  }

  const changeStatus = async (defectId, newStatus, user) => {
    const updatedDefect = defectsService.changeStatus(defectId, newStatus, user)
    loadDefects()
    return updatedDefect
  }

  // Загружаем дефекты при инициализации
  loadDefects()

  return {
    defects,
    currentDefect,
    filters,
    getDefects,
    DEFECT_STATUS,
    DEFECT_PRIORITY,
    loadDefects,
    setFilters,
    createDefect,
    updateDefect,
    deleteDefect,
    addComment,
    changeStatus
  }
})