<template>
  <div class="h-full flex flex-col bg-white">

    <!-- Estado vacío: se muestra cuando no hay tarea seleccionada -->
    <div v-if="!task" class="flex-1 flex flex-col items-center justify-center p-4 text-center">
      <!-- Icono de bienvenida -->
      <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-3">
        <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4">
          </path>
        </svg>
      </div>

      <!-- Mensaje de bienvenida -->
      <h2 class="text-lg font-semibold text-slate-800 mb-1">¡Bienvenido!</h2>
      <p class="text-slate-600 mb-4 text-sm max-w-sm">
        Selecciona una tarea o crea una nueva.
      </p>

      <!-- Botón para crear nueva tarea -->
      <button @click="$emit('create-new')"
        class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm flex items-center gap-2 shadow">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
        </svg>
        Nueva tarea
      </button>
    </div>

    <!-- Detalle de tarea: se muestra cuando hay una tarea seleccionada -->
    <div v-else class="flex-1 p-0">

      <!-- Barra superior con botón de cerrar -->
      <div class="flex items-center justify-between px-3 py-2 border-b bg-white sticky top-0 z-10">
        <button @click="closeDetail" class="p-1 rounded hover:bg-slate-100">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      <!-- Contenedor de contenido de la tarea -->
      <div class="h-full overflow-y-auto p-2">
        <div class="max-w-2xl mx-auto space-y-3">

          <!-- Título de la tarea -->
          <div class="pb-2 border-b">
            <input v-model="editable.title" type="text" placeholder="Título"
              class="w-full text-xl font-semibold bg-transparent border-0 p-0 focus:ring-0 placeholder-slate-400" />

            <!-- Fecha de creación -->
            <div class="mt-1 text-xs text-slate-500 flex items-center gap-1">
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z">
                </path>
              </svg>
              Creada: {{ formatDate(task.createdAt) }}
            </div>
          </div>

          <!-- Estado y prioridad de la tarea -->
          <div class="grid grid-cols-2 gap-2">
            <div>
              <label class="text-xs text-slate-600">Estado</label>
              <select v-model="editable.status"
                class="w-full px-2 py-1.5 border rounded-md text-sm bg-white">
                <option value="pendiente">Pendiente</option>
                <option value="en_progreso">En progreso</option>
                <option value="completada">Completada</option>
              </select>
            </div>

            <div>
              <label class="text-xs text-slate-600">Prioridad</label>
              <select v-model="editable.priority"
                class="w-full px-2 py-1.5 border rounded-md text-sm bg-white">
                <option value="baja">Baja</option>
                <option value="media">Media</option>
                <option value="alta">Alta</option>
              </select>
            </div>
          </div>

          <!-- Descripción de la tarea -->
          <div>
            <label class="text-xs text-slate-600">Descripción</label>
            <textarea 
              v-model="editable.description"
              rows="4"
              placeholder="Descripción..."
              class="w-full px-2 py-1.5 border rounded-md text-sm resize-none">
            </textarea>
          </div>

          <!-- Fecha límite -->
          <div>
            <label class="text-xs text-slate-600">Fecha límite *</label>
            <input v-model="editable.dueDate" type="date" :min="today"
              class="w-full px-2 py-1.5 border rounded-md text-sm" />
            <p v-if="dateError" class="text-xs text-red-600 mt-1">{{ dateError }}</p>
          </div>

          <div class="h-10"></div>
        </div>
      </div>

      <!-- Footer con botones Guardar y Eliminar -->
      <div class="sticky bottom-0 bg-white border-t px-3 py-2">
        <div class="flex justify-end gap-2">

          <!-- Botón Guardar -->
          <button @click="save" :disabled="!hasChanges || !isValid"
            :class="[
              'px-3 py-1.5 rounded-md text-sm flex items-center gap-1',
              hasChanges && isValid ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-400'
            ]">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M5 13l4 4L19 7"></path>
            </svg>
            Guardar
          </button>

          <!-- Botón Eliminar -->
          <button @click="openDeleteModal"
            class="px-3 py-1.5 bg-red-600 text-white rounded-md text-sm flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16">
              </path>
            </svg>
            Eliminar
          </button>

        </div>
      </div>

      <!-- Modal de confirmación de eliminación -->
      <Teleport to="body">
        <div v-if="showDeleteModal"
          class="fixed inset-0 bg-black/40 flex items-center justify-center p-3 z-50">

          <div class="bg-white w-full max-w-sm rounded-xl shadow-xl">

            <!-- Header del modal -->
            <div class="bg-red-600 text-white px-4 py-2 flex items-center justify-between">
              <span class="font-medium text-sm">Eliminar tarea</span>
              <button @click="showDeleteModal = false" class="p-1 hover:bg-white/10 rounded">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <!-- Contenido del modal -->
            <div class="p-4 text-sm">
              <p class="text-slate-700 mb-4">¿Seguro que quieres eliminar esta tarea?</p>

              <div class="flex justify-end gap-2">
                <button @click="showDeleteModal = false"
                  class="px-3 py-1.5 border rounded-md text-sm">
                  Cancelar
                </button>

                <button @click="confirmDelete"
                  class="px-3 py-1.5 bg-red-600 text-white rounded-md text-sm">
                  Eliminar
                </button>
              </div>
            </div>

          </div>
        </div>
      </Teleport>

    </div>
  </div>
</template>

<script setup>
// Importar funciones de Vue
import { reactive, watch, computed, ref } from 'vue'

// Props: recibe la tarea actual
const props = defineProps({
  task: { type: Object, default: null }
})

// Emit: eventos hacia el componente padre
const emit = defineEmits(['update', 'delete', 'create-new', 'dirty-change'])

// Estado del modal de eliminación
const showDeleteModal = ref(false)

// Objeto reactivo editable para mantener cambios locales
const editable = reactive({
  title: '',
  description: '',
  status: 'pendiente',
  priority: 'media',
  dueDate: ''
})

// Observa cambios en la tarea y actualiza editable
watch(() => props.task, (newTask) => {
  if (!newTask) {
    // Si no hay tarea, limpiar campos
    editable.title = ''
    editable.description = ''
    editable.status = 'pendiente'
    editable.priority = 'media'
    editable.dueDate = ''
    emit('dirty-change', false)
    return
  }
  
  // Actualizar editable con la tarea actual
  editable.title = newTask.title || ''
  editable.description = newTask.description || ''
  editable.status = newTask.status || 'pendiente'
  editable.priority = newTask.priority || 'media'
  
  // Normalizar la fecha para el input tipo "date"
  const dueDate = newTask.dueDate || newTask.due_date
  if (dueDate) {
    try {
      const d = new Date(dueDate)
      editable.dueDate = !isNaN(d) ? d.toISOString().slice(0, 10) : ''
    } catch {
      editable.dueDate = ''
    }
  } else {
    editable.dueDate = ''
  }
  
  emit('dirty-change', false)
}, { immediate: true })

// Computed: detecta si hubo cambios en los campos
const hasChanges = computed(() => {
  if (!props.task) return false
  const originalDue = props.task.dueDate || props.task.due_date
  const originalDueNorm = originalDue ? new Date(originalDue).toISOString().slice(0, 10) : ''
  return (
    editable.title !== (props.task.title || '') ||
    editable.description !== (props.task.description || '') ||
    editable.status !== (props.task.status || 'pendiente') ||
    editable.priority !== (props.task.priority || 'media') ||
    (editable.dueDate || '') !== originalDueNorm
  )
})

// Observa cambios y emite evento "dirty-change"
watch(() => ({ ...editable }), () => {
  if (props.task) emit('dirty-change', hasChanges.value)
}, { deep: true })

// Fecha de hoy para validaciones
const today = new Date().toISOString().split('T')[0]
const dateError = ref('')

// Computed: valida los campos antes de guardar
const isValid = computed(() => {
  if (!props.task) return false
  const hasTitle = editable.title && editable.title.trim() !== ''
  const hasDescription = editable.description && editable.description.trim() !== ''
  const hasDueDate = editable.dueDate && editable.dueDate.trim() !== ''

  let hasValidDate = false
  if (hasDueDate) {
    const selectedDate = new Date(editable.dueDate)
    const todayDate = new Date(today)
    hasValidDate = selectedDate >= todayDate
    dateError.value = selectedDate < todayDate ? 'La fecha no puede ser anterior a hoy' : ''
  } else {
    dateError.value = 'La fecha límite es obligatoria'
  }

  return hasTitle && hasDescription && hasDueDate && hasValidDate
})

// Formatea fecha en español
function formatDate(date) {
  if (!date) return '—'
  try {
    const d = new Date(date)
    return isNaN(d) ? '—' : d.toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })
  } catch {
    return '—'
  }
}

// Función para guardar cambios
function save() {
  if (!hasChanges.value || !isValid.value) return
  const selectedDate = new Date(editable.dueDate)
  const todayDate = new Date(today)
  if (selectedDate < todayDate) {
    dateError.value = 'La fecha no puede ser anterior a hoy'
    return
  }

  emit('update', {
    title: editable.title,
    description: editable.description,
    status: editable.status,
    priority: editable.priority,
    dueDate: editable.dueDate || null
  })
}

// Exponer datos a componente padre si es necesario
defineExpose({
  getData() {
    return {
      title: editable.title,
      description: editable.description,
      status: editable.status,
      priority: editable.priority,
      dueDate: editable.dueDate || null
    }
  }
})

// Funciones para abrir y confirmar eliminación
function openDeleteModal() {
  showDeleteModal.value = true
}

function confirmDelete() {
  showDeleteModal.value = false
  emit('delete', props.task.id)
}

// Función para cerrar detalle de tarea y emitir datos actuales
function closeDetail() {
  emit('update', {
    title: editable.title,
    description: editable.description,
    status: editable.status,
    priority: editable.priority,
    dueDate: editable.dueDate || null
  })
  emit('dirty-change', false)
}
</script>
