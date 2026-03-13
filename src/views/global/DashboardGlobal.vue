<template>
  <div class="app-page">
    <div class="container py-4">
      <div class="app-topbar">
        <div>
          <h2 class="app-title mb-1">Dashboard Global</h2>
          <p class="app-subtitle mb-0">
            Resumen global de ventas por fecha, sucursal y usuario.
          </p>
        </div>
      </div>

      <!-- Filtros -->
      <div class="app-card mb-4">
        <div class="app-card-body">
          <div class="app-filters">
            <div class="app-filter-group">
              <label class="form-label">Sucursal</label>
              <select
                class="form-select form-select-sm"
                v-model="sucursalSeleccionada"
                :disabled="!esSuperAdmin"
              >
                <option value="ALL">Todas las sucursales</option>

                <option v-for="s in sucursales" :key="s.id" :value="String(s.id)">
                  {{ s.nombre }}
                </option>
              </select>

              <small v-if="!esSuperAdmin" class="text-muted d-block mt-1">
                Tu sucursal se aplica automáticamente por el token.
              </small>
            </div>

            <div class="app-filter-group">
              <label class="form-label">Fecha</label>
              <input
                type="date"
                v-model="selectedDate"
                class="form-control form-control-sm"
              />
            </div>

            <div class="app-filter-group">
              <button class="btn btn-sm btn-outline-secondary" @click="setHoy">
                Hoy
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-if="loading" class="text-muted">Cargando datos...</div>

      <div v-if="error" class="alert alert-danger">
        <strong>Error:</strong> {{ error }}
      </div>

      <!-- KPIs -->
      <div class="row g-3 mb-4" v-if="!loading && dashboard">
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
              <h4 class="mb-0">{{ totalVentasMes }}</h4>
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
                  <td class="text-end">Q {{ money(u.total) }}</td>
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
                  <td class="text-end">Q {{ money(u.total) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div
        v-if="!loading && dashboard && !ventasPorUsuarioMes.length && !ventasPorUsuarioDia.length"
        class="app-empty-state"
      >
        <i class="bi bi-globe app-empty-icon"></i>
        <div class="app-empty-title">No hay ventas</div>
        <div class="app-empty-text">
          No hay ventas para los filtros seleccionados.
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import apiClient from '../../api/client'
import { useAuthStore } from '../../stores/auth'

const authStore = useAuthStore()

const loading = ref(false)
const error = ref('')
const dashboard = ref(null)

// opcional: luego conectas sucursales reales
const sucursales = ref([])

const sucursalSeleccionada = ref('ALL')
const selectedDate = ref(getHoy())

function getHoy() {
  const d = new Date()
  return d.toISOString().slice(0, 10)
}

function setHoy() {
  selectedDate.value = getHoy()
}

const userRol = computed(() => {
  const u = authStore.user
  return u?.rol ?? u?.role ?? u?.tipoRol ?? null
})

const esSuperAdmin = computed(() =>
  ['SUPER_ADMIN', 'SYSTEM_OWNER'].includes(userRol.value),
)

function money(n) {
  return Number(n ?? 0).toFixed(2)
}

const totalDia = computed(() => money(dashboard.value?.kpis?.totalDia ?? 0))
const totalMes = computed(() => money(dashboard.value?.kpis?.totalMes ?? 0))
const totalVentasMes = computed(() =>
  Number(dashboard.value?.kpis?.totalVentasMes ?? 0),
)

const ventasPorUsuarioMes = computed(
  () => dashboard.value?.ventasPorUsuarioMes ?? [],
)
const ventasPorUsuarioDia = computed(
  () => dashboard.value?.ventasPorUsuarioDia ?? [],
)

async function cargarDashboard() {
  loading.value = true
  error.value = ''

  try {
    const token = localStorage.getItem('access_token')
    if (!token) {
      error.value = 'No hay token (access_token). Inicia sesión.'
      return
    }

    if (!authStore.user) {
      authStore.loadUserFromStorage()
    }

    if (!authStore.user) {
      error.value = 'No se pudo cargar el usuario desde el storage.'
      return
    }

    if (!esSuperAdmin.value) {
      error.value = `No autorizado. Rol actual: ${userRol.value ?? 'N/A'}. (Se requiere SUPER_ADMIN)`
      return
    }

    const params = { fecha: selectedDate.value }

    if (sucursalSeleccionada.value !== 'ALL') {
      params.sucursalId = Number(sucursalSeleccionada.value)
    }

    const res = await apiClient.get('/ventas/dashboard-global', { params })
    dashboard.value = res.data
  } catch (e) {
    const status = e?.response?.status
    const data = e?.response?.data

    console.log('DASHBOARD ERROR STATUS:', status)
    console.log('DASHBOARD ERROR DATA (raw):', data)
    console.log('DASHBOARD ERROR DATA (json):', JSON.stringify(data, null, 2))

    const msg = Array.isArray(data?.message)
      ? data.message.join(' | ')
      : (data?.message || data?.error || data?.detail)

    error.value = msg || JSON.stringify(data) || `Error ${status || ''}`
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  if (!authStore.user && localStorage.getItem('access_token')) {
    authStore.loadUserFromStorage()
  }
  cargarDashboard()
})

watch([selectedDate, sucursalSeleccionada], () => {
  if (authStore.user && esSuperAdmin.value) {
    cargarDashboard()
  }
})
</script>