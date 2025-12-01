<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-100 p-6">
    <div class="max-w-[1600px] mx-auto">
      <header class="mb-8">
        <h1 class="text-2xl font-bold text-slate-800 mb-1">Gestor de Tareas</h1>
        <p class="text-sm text-slate-600">Organiza y administra tus tareas de manera eficiente</p>
      </header>

      <!-- Contenedor principal de la aplicación -->
      <div class="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200 h-[85vh]" style="height: calc(100vh - 200px); min-height: 600px;">
        <div class="grid grid-cols-1 lg:grid-cols-3 h-full min-h-0">
          <aside class="border-r border-slate-200 bg-slate-50/50 flex flex-col h-full min-h-0">
    
            <!-- Filtros y barra de búsqueda -->
            <div class="p-5 border-b border-slate-200 space-y-4 bg-white">
              <div class="flex items-center gap-3">
                <div class="relative flex-1">
                  <input 
                    v-model="searchFilter" 
                    type="text" 
                    placeholder="Buscar tareas..." 
                    class="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                  <svg class="absolute left-3 top-3.5 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                  </svg>
                </div>

                <!-- Botón para crear nueva tarea -->
                <button 
                  @click="startCreate" 
                  class="px-5 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition shadow-sm font-medium flex items-center gap-2"
                  title="Nueva tarea"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                  </svg>
                  <span class="hidden sm:inline">Nueva</span>
                </button>
              </div>
              
              <!-- Filtro por estado de tareas -->
              <div>
                <label class="text-xs font-semibold text-slate-600 mb-2 block">Filtrar por estado</label>
                <div class="flex gap-2 flex-wrap">
                  <button
                    v-for="status in statusOptions"
                    :key="status.value"
                    @click="statusFilter = status.value"
                    :class="[ 
                      'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                      statusFilter === status.value
                        ? status.activeClass
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    ]"
                  >
                    {{ status.label }}
                  </button>
                </div>
              </div>
            </div>

            <!-- Lista de tareas o loader mientras cargan -->
            <div v-if="loading" class="flex-1 flex items-center justify-center">
              <div class="text-center">
                <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                <p class="mt-4 text-slate-600">Cargando tareas...</p>
              </div>
            </div>
            <div v-else class="flex-1 min-h-0 overflow-y-auto">
              <!-- Componente que muestra lista de tareas -->
              <TaskPreviewList
                :tasks="filteredTasks"
                :selected-id="selectedTaskId"
                @select="selectTask"
              />
            </div>
          </aside>

          <!-- Panel derecho: detalle de la tarea -->
          <section class="lg:col-span-2 hidden lg:block">
            <TaskDetail
              ref="taskDetailRef"
              :task="selectedTask"
              @update="onUpdate"
              @delete="onDelete"
              @create-new="startCreate"
              @dirty-change="onDirtyChange"
            />
          </section>

          <!-- Modal de detalle de tarea para móviles -->
          <Teleport to="body">
            <div 
              v-if="selectedTask && isMobile" 
              class="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center p-2 z-50"
            >
              <div class="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
                <TaskDetail
                  ref="taskDetailRef"
                  :task="selectedTask"
                  @update="onUpdate"
                  @delete="onDeleteMobile"
                  @dirty-change="onDirtyChange"
                />
                <div class="p-3 border-t flex justify-end">
                  <button 
                    @click="selectedTaskId = null"
                    class="px-4 py-2 bg-slate-200 rounded-lg hover:bg-slate-300"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          </Teleport>

        </div>
      </div>
    </div>

    <!-- Modal para crear nueva tarea -->
    <Teleport to="body">
      <div v-if="showCreateModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div class="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden">
          <!-- Encabezado del modal -->
          <div class="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 text-white">
            <h3 class="text-xl font-bold">Nueva Tarea</h3>
          </div>
          <!-- Formulario de creación de tarea -->
          <form @submit.prevent="createTask" class="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            
            <!-- Título -->
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Título *</label>
              <input 
                v-model="newTask.title" 
                type="text" 
                placeholder="Título de la tarea" 
                required
                class="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p v-if="validationErrors.title" class="text-xs text-red-600 mt-1">{{ validationErrors.title }}</p>
            </div>

            <!-- Descripción -->
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Descripción *</label>
              <textarea 
                v-model="newTask.description" 
                rows="4" 
                placeholder="Describe la tarea..."
                required
                class="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              ></textarea>
              <p v-if="validationErrors.description" class="text-xs text-red-600 mt-1">{{ validationErrors.description }}</p>
            </div>

            <!-- Estado -->
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Estado *</label>
              <select v-model="newTask.status" required class="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="pendiente">Pendiente</option>
                <option value="en_progreso">En progreso</option>
                <option value="completada">Completada</option>
              </select>
            </div>

            <!-- Fecha límite -->
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Fecha límite *</label>
              <input 
                v-model="newTask.dueDate" 
                type="date" 
                :min="today"
                required
                class="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
              />
              <p v-if="validationErrors.dueDate" class="text-xs text-red-600 mt-1">{{ validationErrors.dueDate }}</p>
            </div>

            <!-- Prioridad -->
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-2">Prioridad *</label>
              <select v-model="newTask.priority" required class="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="baja">Baja</option>
                <option value="media">Media</option>
                <option value="alta">Alta</option>
              </select>
            </div>

            <!-- Botones: cancelar o crear tarea -->
            <div class="flex justify-end gap-3 pt-4">
              <button 
                type="button" 
                @click="closeCreateModal" 
                class="px-6 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium"
              >
                Cancelar
              </button>
              <button 
                type="submit"
                class="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm font-medium"
              >
                Crear tarea
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- Modal de confirmación de cambios no guardados -->
      <div v-if="showUnsavedModal" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <div class="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">
          <div class="bg-amber-500 px-6 py-4 text-white flex items-center gap-3">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
            </svg>
            <h3 class="text-xl font-bold">Cambios sin guardar</h3>
          </div>
          <div class="p-6">
            <p class="text-slate-700 mb-6">Tienes cambios sin guardar. ¿Qué deseas hacer?</p>
            <div class="flex flex-col gap-3">
              <button 
                @click="confirmWithSave" 
                class="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
              >
                Guardar y continuar
              </button>
              <button 
                @click="confirmWithoutSave" 
                class="w-full px-6 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300 transition font-medium"
              >
                Salir sin guardar
              </button>
              <button 
                @click="cancelNavigation" 
                class="w-full px-6 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-medium"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup>

import { ref, computed, onMounted } from 'vue'
import TaskPreviewList from '../components/taskPreviewList.vue'
import TaskDetail from '../components/taskDetail.vue'
import { getTasks, createTask as apiCreateTask, updateTask as apiUpdateTask, deleteTask as apiDeleteTask } from '../api/tasks.js'

/* --- VARIABLES REACTIVAS --- */
const tasks = ref([])                 // Lista de tareas
const loading = ref(false)            // Estado de carga
const searchFilter = ref('')          // Texto de búsqueda
const statusFilter = ref('todos')     // Filtro por estado
const selectedTaskId = ref(null)      // Tarea seleccionada
const showCreateModal = ref(false)    // Mostrar modal de nueva tarea
const showUnsavedModal = ref(false)   // Modal de cambios no guardados
const pendingTaskId = ref(null)       // ID de tarea pendiente de navegación
const isDirty = ref(false)            // Detecta si hay cambios sin guardar
const validationErrors = ref({})      // Errores de validación del formulario
const today = new Date().toISOString().split('T')[0]  // Fecha mínima válida para tareas
const taskDetailRef = ref(null)       // Referencia al componente de detalle

/* Opciones de filtro de estado */
const statusOptions = [
  { value: 'todos', label: 'Todos', activeClass: 'bg-slate-700 text-white' },
  { value: 'pendiente', label: 'Pendiente', activeClass: 'bg-amber-500 text-white' },
  { value: 'en_progreso', label: 'En progreso', activeClass: 'bg-blue-600 text-white' },
  { value: 'completada', label: 'Completada', activeClass: 'bg-green-600 text-white' }
]

/* Nueva tarea (modelo para el formulario) */
const newTask = ref({
  title: '',
  description: '',
  status: 'pendiente',
  priority: 'media',
  dueDate: ''
})

/* Tareas filtradas según búsqueda y estado */
const filteredTasks = computed(() => {
  return tasks.value.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchFilter.value.toLowerCase()) ||
                         (task.description || '').toLowerCase().includes(searchFilter.value.toLowerCase())
    const matchesStatus = statusFilter.value === 'todos' || task.status === statusFilter.value
    return matchesSearch && matchesStatus
  })
})

/* Tarea actualmente seleccionada */
const selectedTask = computed(() => {
  return tasks.value.find(t => t.id === selectedTaskId.value) || null
})

/* --- MÉTODOS --- */
/* Seleccionar una tarea, mostrando modal de cambios no guardados si es necesario */
function selectTask(task) {
  if (isDirty.value && selectedTaskId.value !== task.id) {
    pendingTaskId.value = task.id
    showUnsavedModal.value = true
    return
  }
  selectedTaskId.value = task.id
}

/* Detectar cambios en detalle */
function onDirtyChange(dirty) {
  isDirty.value = dirty
}

/* Iniciar creación de nueva tarea */
function startCreate() {
  if (isDirty.value) {
    pendingTaskId.value = 'create'
    showUnsavedModal.value = true
    return
  }
  showCreateModal.value = true
}

/* Validación de nueva tarea */
function validateNewTask() {
  validationErrors.value = {}
  let isValid = true
  if (!newTask.value.title || newTask.value.title.trim() === '') {
    validationErrors.value.title = 'El título es obligatorio'
    isValid = false
  }
  if (!newTask.value.description || newTask.value.description.trim() === '') {
    validationErrors.value.description = 'La descripción es obligatoria'
    isValid = false
  }
  if (!newTask.value.dueDate) {
    validationErrors.value.dueDate = 'La fecha límite es obligatoria'
    isValid = false
  } else if (new Date(newTask.value.dueDate) < new Date(today)) {
    validationErrors.value.dueDate = 'La fecha no puede ser anterior a hoy'
    isValid = false
  }
  return isValid
}

/* Crear nueva tarea */
async function createTask() {
  if (!validateNewTask()) return
  try {
    const response = await apiCreateTask({ ...newTask.value, createdAt: new Date() })
    await loadTasks()       // recargar tareas
    closeCreateModal()      // cerrar modal
    selectedTaskId.value = response.data.id
  } catch (error) {
    console.error('Error creando tarea:', error)
    alert('Error al crear la tarea')
  }
}

/* Cerrar modal de creación */
function closeCreateModal() {
  newTask.value = { title:'', description:'', status:'pendiente', priority:'media', dueDate:'' }
  validationErrors.value = {}
  showCreateModal.value = false
}

/* Actualizar tarea existente */
async function onUpdate(updatedData) {
  const task = tasks.value.find(t => t.id === selectedTaskId.value)
  if (task) {
    try {
      await apiUpdateTask(task.id, updatedData)
      await loadTasks()
      selectedTaskId.value = null
      isDirty.value = false
    } catch (error) {
      console.error('Error actualizando tarea:', error)
      alert('Error al actualizar la tarea')
    }
  }
}

/* Eliminar tarea */
async function onDelete(taskId) {
  try {
    await apiDeleteTask(taskId)
    await loadTasks()
    selectedTaskId.value = null
    isDirty.value = false
  } catch (error) {
    console.error('Error eliminando tarea:', error)
    alert('Error al eliminar la tarea')
  }
}

/* Confirmar cambios desde el modal */
async function confirmWithSave() {
  showUnsavedModal.value = false
  if (selectedTask.value) {
    const updatedData = taskDetailRef.value?.getData()
    if (updatedData) {
      await apiUpdateTask(selectedTask.value.id, updatedData)
      await loadTasks()
    }
  }
  selectedTaskId.value = pendingTaskId.value === 'create' ? null : pendingTaskId.value
  showCreateModal.value = pendingTaskId.value === 'create'
  pendingTaskId.value = null
  isDirty.value = false
}

/* Confirmar cambios descartando desde el modal */
function confirmWithoutSave() {
  showUnsavedModal.value = false
  selectedTaskId.value = pendingTaskId.value === 'create' ? null : pendingTaskId.value
  showCreateModal.value = pendingTaskId.value === 'create'
  pendingTaskId.value = null
  isDirty.value = false
}

/* Cancelar navegación sin cambios desde el modal */
function cancelNavigation() {
  showUnsavedModal.value = false
  pendingTaskId.value = null
}

/* Cargar tareas desde el backend */
async function loadTasks() {
  try {
    loading.value = true
    const response = await getTasks()
    tasks.value = response.data
  } catch (error) {
    console.error('Error cargando tareas:', error)
    alert('Error al cargar las tareas. Verifica que el servidor esté corriendo.')
  } finally {
    loading.value = false
  }
}

/* Detectar tamaño de pantalla para móvil */
const isMobile = ref(false)
function checkScreenSize() {
  isMobile.value = window.innerWidth < 1024
}

onMounted(() => {
  loadTasks()
  checkScreenSize()
  window.addEventListener('resize', checkScreenSize)
})

/* Cerrar detalle en móvil */
function closeDetailOnMobile() {
  selectedTaskId.value = null
}

/* Eliminar tarea desde móvil */
async function onDeleteMobile(taskId) {
  await onDelete(taskId)
  closeDetailOnMobile()
}
</script>
