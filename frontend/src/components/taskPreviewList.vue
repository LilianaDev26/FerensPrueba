<template>
  <div class="h-full flex flex-col">
    <div v-if="tasks.length === 0" class="p-4 text-center text-slate-500">
      <svg class="w-14 h-14 mx-auto mb-2 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
      </svg>
      <p class="font-medium">No hay tareas</p>
      <p class="text-sm">Crea una nueva tarea para comenzar</p>
    </div>
    
    <div v-else class="divide-y divide-slate-100 flex-1 min-h-0 overflow-y-auto custom-scroll">
      <button
        v-for="task in tasks"
        :key="task.id"
        @click="$emit('select', task)"
        :class="[
          'w-full text-left px-3 py-3 transition-all duration-200',
          'hover:bg-blue-50 focus:bg-blue-50 focus:outline-none',
          selectedId === task.id ? 'bg-blue-100 border-l-4 border-blue-600' : ''
        ]"
      >
        <div class="flex items-center justify-between gap-2 mb-1">
          <h3 class="font-semibold text-slate-900 flex-1 truncate">{{ task.title }}</h3>
          <span :class="getStatusBadgeClass(task.status)" class="text-[11px] px-2 py-0.5 rounded-full font-medium whitespace-nowrap flex-shrink-0">
            {{ task.status }}
          </span>
        </div>
        <p class="text-[13px] text-slate-600 line-clamp-2 mb-1">{{ task.description || 'Sin descripción' }}</p>
        <div class="flex items-center gap-2 text-[11px] text-slate-500 min-w-0">
          <span class="flex items-center gap-1 flex-shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
            </svg>
            {{ formatDate(task.createdAt) }}
          </span>
          <span v-if="task.priority" :class="getPriorityClass(task.priority)" class="font-medium truncate">
            Prioridad: {{ getPriorityLabel(task.priority) }}
          </span>
        </div>
      </button>
    </div>
  </div>
</template>

<script setup>
/* Propiedades que recibe el componente padre */
defineProps({
  tasks: { type: Array, default: () => [] }, /*lista de tareas*/
  selectedId: { type: Number, default: null } /*ID de la tarea seleccionada*/
})

defineEmits(['select'])

/* Función para formatear las fechas */
function formatDate(date) {
  if (!date) return '—'
  try {
    const d = new Date(date)
    if (isNaN(d)) return '—'
    return d.toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' })
  } catch {
    return '—'
  }
}

function getStatusBadgeClass(status) {
  switch (status) {
    case 'completada':
      return 'bg-green-100 text-green-800'
    case 'en_progreso':
      return 'bg-blue-100 text-blue-800'
    case 'pendiente':
      return 'bg-amber-100 text-amber-800'
    default:
      return 'bg-slate-100 text-slate-800'
  }
}

function getPriorityClass(priority) {
  switch (priority) {
    case 'alta':
      return 'text-red-600'
    case 'media':
      return 'text-amber-600'
    case 'baja':
      return 'text-slate-500'
    default:
      return 'text-slate-500'
  }
}

function getPriorityLabel(priority) {
  switch (priority) {
    case 'alta':
      return 'Alta'
    case 'media':
      return 'Media'
    case 'baja':
      return 'Baja'
    default:
      return priority
  }
}
</script>

<style scoped>
.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.custom-scroll {
  scrollbar-width: thin;
}
.custom-scroll::-webkit-scrollbar {
  width: 8px;
}
.custom-scroll::-webkit-scrollbar-thumb {
  background-color: rgba(100,116,139,0.4);
  border-radius: 9999px;
}
</style>
