<template>
  <div class="app-page">
    <div class="container py-4">
      <div class="app-topbar">
        <div>
          <h2 class="app-title mb-1">Dashboard de Sucursal</h2>
          <p class="app-subtitle mb-0">
            Resumen de ventas diarias y mensuales por sucursal y por usuario.
          </p>
        </div>
      </div>

      <!-- Filtro de fecha -->
      <div class="app-card mb-4">
        <div class="app-card-body">
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <label class="form-label mb-0">Fecha:</label>
            <input
              type="date"
              v-model="selectedDate"
              class="form-control form-control-sm"
              style="max-width: 180px"
            />
            <button class="btn btn-sm btn-outline-secondary" @click="setHoy">
              Hoy
            </button>
          </div>
        </div>
      </div>

      <div v-if="loading" class="text-muted">Cargando datos...</div>

      <div v-if="error" class="alert alert-danger">
        {{ error }}
      </div>

      <!-- KPIs -->
      <div class="row g-3 mb-4" v-if="!loading">
        <div class="col-md-4">
          <div class="app-card h-100">
            <div class="app-card-body text-center">
              <div class="small text-muted mb-2">Total vendido el día</div>
              <h4 class="mb-0">Q {{ totalDia }}</h4>
            </div>
          </div>
        </div>

        <div class="col-md-4">
          <div class="app-card h-100">
            <div class="app-card-body text-center">
              <div class="small text-muted mb-2">Total vendido el mes</div>
              <h4 class="mb-0">Q {{ totalMes }}</h4>
            </div>
          </div>
        </div>

        <div class="col-md-4">
          <div class="app-card h-100">
            <div class="app-card-body text-center">
              <div class="small text-muted mb-2">Total de ventas (mes)</div>
              <h4 class="mb-0">{{ ventasFiltradas.length }}</h4>
            </div>
          </div>
        </div>
      </div>

      <!-- Ventas por usuario (MES) -->
      <div class="app-card mb-4" v-if="ventasPorUsuarioMes.length">
        <div class="app-card-body">
          <div class="app-section-title mb-3">Ventas por usuario (mes)</div>

          <div class="table-responsive">
            <table class="table table-sm align-middle mb-0 app-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th class="text-end">Total vendido</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in ventasPorUsuarioMes" :key="u.usuarioId">
                  <td>{{ u.nombre }}</td>
                  <td class="text-end">Q {{ u.total }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Ventas por usuario (DÍA) -->
      <div class="app-card" v-if="ventasPorUsuarioDia.length">
        <div class="app-card-body">
          <div class="app-section-title mb-3">Ventas por usuario ({{ selectedDate }})</div>

          <div class="table-responsive">
            <table class="table table-sm align-middle mb-0 app-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th class="text-end">Total vendido</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="u in ventasPorUsuarioDia" :key="u.usuarioId">
                  <td>{{ u.nombre }}</td>
                  <td class="text-end">Q {{ u.total }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div
        v-if="!loading && !error && !ventasPorUsuarioMes.length && !ventasPorUsuarioDia.length"
        class="app-empty-state"
      >
        <i class="bi bi-bar-chart app-empty-icon"></i>
        <div class="app-empty-title">No hay datos</div>
        <div class="app-empty-text">
          No hay datos para mostrar en la fecha seleccionada.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import apiClient from '../../api/client'
import { useAuthStore } from '../../stores/auth'

const authStore = useAuthStore()

const ventas = ref([])
const loading = ref(false)
const error = ref('')

// Fecha seleccionada
const selectedDate = ref(getHoy())

function getHoy() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const setHoy = () => {
  selectedDate.value = getHoy()
}

const soloFechaLocal = (iso) => {
  if (!iso) return null
  const d = new Date(iso)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const cargarVentas = async () => {
  loading.value = true
  error.value = ''

  try {
    const res = await apiClient.get('/ventas')

    ventas.value = res.data.filter(
      (v) => !v.anulada && v.sucursal?.id === authStore.user?.sucursalId,
    )
  } catch (e) {
    console.error(e)
    error.value = 'Error al cargar ventas de la sucursal'
  } finally {
    loading.value = false
  }
}

const ventasFiltradas = computed(() => {
  const mes = selectedDate.value.slice(0, 7)
  return ventas.value.filter((v) => soloFechaLocal(v.fecha)?.startsWith(mes))
})

const totalDia = computed(() => {
  return ventasFiltradas.value
    .filter((v) => soloFechaLocal(v.fecha) === selectedDate.value)
    .reduce((sum, v) => sum + Number(v.total), 0)
    .toFixed(2)
})

const totalMes = computed(() => {
  return ventasFiltradas.value
    .reduce((sum, v) => sum + Number(v.total), 0)
    .toFixed(2)
})

const ventasPorUsuarioMes = computed(() => {
  const map = {}

  ventasFiltradas.value.forEach((v) => {
    const id = v.usuario?.id ?? v.usuarioId ?? 'N/A'
    const nombre = v.usuario?.nombre ?? 'Usuario eliminado'

    if (!map[id]) map[id] = { usuarioId: id, nombre, total: 0 }
    map[id].total += Number(v.total)
  })

  return Object.values(map).map((u) => ({
    ...u,
    total: u.total.toFixed(2),
  }))
})

const ventasPorUsuarioDia = computed(() => {
  const map = {}

  ventasFiltradas.value
    .filter((v) => soloFechaLocal(v.fecha) === selectedDate.value)
    .forEach((v) => {
      const id = v.usuario?.id ?? v.usuarioId ?? 'N/A'
      const nombre = v.usuario?.nombre ?? 'Usuario eliminado'

      if (!map[id]) map[id] = { usuarioId: id, nombre, total: 0 }
      map[id].total += Number(v.total)
    })

  return Object.values(map).map((u) => ({
    ...u,
    total: u.total.toFixed(2),
  }))
})

onMounted(async () => {
  if (!authStore.user) {
    await authStore.loadUserFromStorage()
  }
  await cargarVentas()
})
</script>