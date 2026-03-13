<template>
  <div class="app-page auditoria-page">
    <div class="container py-4">
      <!-- TOPBAR -->
      <div class="app-topbar auditoria-topbar">
        <div>
          <h2 class="app-title mb-1">Auditoría</h2>
          <p class="app-subtitle mb-0">
            Revisa existencias, alertas de stock y exporta resultados por sucursal.
          </p>
        </div>

        <div class="auditoria-topbar-right" v-if="puedeOperar">
          <div class="auditoria-kpi">
            <div class="auditoria-kpi-number">
              {{ filteredRows.length }}
            </div>
            <div class="auditoria-kpi-label">Registros</div>
          </div>

          <div class="auditoria-kpi">
            <div class="auditoria-kpi-number text-danger">
              {{ countNeg }}
            </div>
            <div class="auditoria-kpi-label">Negativos</div>
          </div>

          <div class="auditoria-kpi">
            <div class="auditoria-kpi-number text-warning">
              {{ countZero }}
            </div>
            <div class="auditoria-kpi-label">En cero</div>
          </div>

          <div class="auditoria-kpi">
            <div class="auditoria-kpi-number text-primary">
              {{ countLow }}
            </div>
            <div class="auditoria-kpi-label">Bajo mínimo</div>
          </div>
        </div>
      </div>

      <!-- FILTROS -->
      <div class="app-card mb-3">
        <div class="app-card-header">
          <div>
            <div class="app-section-title">Filtros</div>
          </div>
        </div>

        <div class="app-card-body">
          <div class="auditoria-filtros">
            <div class="row g-3 align-items-end">
              <div class="col-lg-4 col-md-6">
                <label class="form-label small mb-1">
                  Buscar
                </label>
                <input
                  v-model.trim="search"
                  class="form-control"
                  placeholder="Buscar"
                  @keyup.enter="load"
                />
              </div>

              <div class="col-lg-3 col-md-6">
                <label class="form-label small mb-1">Sucursal</label>

                <input
                  v-if="isAdmin && !isSuperAdmin"
                  class="form-control"
                  :value="labelSucursal"
                  disabled
                />

                <button
                  v-else
                  class="btn btn-outline-secondary w-100 text-start"
                  type="button"
                  @click="abrirModalSucursal"
                >
                  {{ sucursalLabel }}
                </button>

                <div class="form-text">
                  {{
                    isSuperAdmin
                      ? 'Selecciona la sucursal a auditar.'
                      : 'Solo puedes ver tu sucursal.'
                  }}
                </div>
              </div>

              <div class="col-lg-3 col-md-6">
                <label class="form-label small mb-1">Filtro</label>
                <select v-model="modoFiltro" class="form-select">
                  <option value="todos">Todos</option>
                  <option value="alerta">Solo alertas</option>
                  <option value="negativo">Stock &lt; 0</option>
                  <option value="cero">Stock = 0</option>
                  <option value="bajo_minimo">Stock &lt;= mínimo</option>
                </select>
              </div>

              <div class="col-lg-2 col-md-6">
                <div class="d-grid gap-2">
                  <button
                    class="btn btn-outline-secondary"
                    type="button"
                    @click="load"
                    :disabled="loading"
                  >
                    {{ loading ? 'Cargando…' : 'Recargar' }}
                  </button>

                  <button
                    class="btn btn-outline-primary"
                    type="button"
                    @click="exportCSV"
                    :disabled="filteredRows.length === 0"
                  >
                    Exportar CSV
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div
            v-if="!puedeOperar && isSuperAdmin"
            class="alert alert-warning py-2 small mt-3 mb-0"
          >
            Debes seleccionar una sucursal para ver el stock.
          </div>
        </div>
      </div>

      <!-- RESULTADOS -->
      <div class="app-card">
        <div class="app-card-header">
          <div>
            <div class="app-section-title mb-0">Resultados de auditoría</div>
            <div class="app-subtitle" v-if="puedeOperar">
              Sucursal operativa: <strong>{{ labelSucursal }}</strong>
            </div>
          </div>

          <div class="auditoria-summary-badges" v-if="!loading && filteredRows.length">
            <span class="badge auditoria-badge-soft">Registros: {{ filteredRows.length }}</span>
            <span class="badge auditoria-badge-soft">Stock &lt; 0: {{ countNeg }}</span>
            <span class="badge auditoria-badge-soft">Stock = 0: {{ countZero }}</span>
            <span class="badge auditoria-badge-soft">Bajo mínimo: {{ countLow }}</span>
          </div>
        </div>

        <div class="app-card-body">
          <div v-if="loading" class="app-empty-state">
            <span class="app-empty-icon">⏳</span>
            <div class="app-empty-title">Cargando auditoría</div>
            <div class="app-empty-text">
              Estamos obteniendo la información de existencias de la sucursal.
            </div>
          </div>

          <div v-else-if="error" class="alert alert-danger py-2">
            {{ error }}
          </div>

          <div class="table-responsive" v-else-if="filteredRows.length > 0">
            <table class="table align-middle mb-0 app-table auditoria-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th class="text-end">Mínimo</th>
                  <th class="text-end">Stock</th>
                  <th>Estado</th>
                </tr>
              </thead>

              <tbody>
                <tr
                  v-for="r in filteredRows"
                  :key="r.productoId"
                  :class="rowClassCustom(r)"
                >
                  <td class="text-muted">{{ r.codigo || '—' }}</td>

                  <td>
                    <div class="fw-semibold">{{ r.nombre }}</div>
                    <div class="text-muted small">ID: {{ r.productoId }}</div>
                  </td>

                  <td>{{ r.categoriaNombre || 'Sin categoría' }}</td>

                  <td class="text-end">{{ fmtQty(r.stockMinimo) }}</td>

                  <td class="text-end fw-bold">{{ fmtQty(r.stock) }}</td>

                  <td>
                    <span
                      class="badge"
                      :class="badgeEstadoClass(r)"
                    >
                      {{ estadoLabel(r) }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-else class="app-empty-state">
            <i class="bi bi-box-seam app-empty-icon"></i>
            <div class="app-empty-title">No hay resultados</div>
            <div class="app-empty-text">
              No hay resultados con los filtros actuales.
            </div>
          </div>

        </div>
      </div>
    </div>

    <!-- MODAL SUCURSAL -->
    <Teleport to="body">
  <div
    v-if="mostrarModalSucursal"
    class="app-modal-overlay"
    @click.self="cerrarModalSucursal"
  >
    <div class="app-modal app-modal-lg auditoria-modal">
      <div class="app-modal-header auditoria-modal-header">
        <div>
          <div class="auditoria-modal-eyebrow">Auditoría</div>
          <h5 class="mb-1 fw-bold">Seleccionar sucursal</h5>
          <div class="small text-muted">
            Elige la sucursal que deseas auditar para cargar existencias y alertas.
          </div>
        </div>

        <button
          type="button"
          class="btn-close"
          @click="cerrarModalSucursal"
        ></button>
      </div>

      <div class="app-modal-body auditoria-modal-body">
        <div v-if="sucursales.length === 0" class="app-empty-state">
          <i class="bi bi-building app-empty-icon"></i>
          <div class="app-empty-title">No hay sucursales disponibles</div>
          <div class="app-empty-text">
            Verifica que existan sucursales registradas.
          </div>
        </div>

        <template v-else>
          <div class="auditoria-modal-helper mb-3">
            <i class="bi bi-info-circle me-2"></i>
            Selecciona una sucursal para continuar con la auditoría.
          </div>

          <div class="row g-3">
            <div class="col-12 col-md-6" v-for="s in sucursales" :key="s.id">
              <button
                type="button"
                class="app-select-card auditoria-select-card"
                :class="{ active: Number(sucursalIdTemporal) === Number(s.id) }"
                @click="sucursalIdTemporal = Number(s.id)"
              >
                <div class="auditoria-select-top">
                  <div class="auditoria-select-title-wrap">
                    <span class="auditoria-select-icon">
                      <i class="bi bi-shop"></i>
                    </span>

                    <div>
                      <div class="auditoria-select-title">{{ s.nombre }}</div>
                      <div class="auditoria-select-subtitle">Sucursal ID {{ s.id }}</div>
                    </div>
                  </div>

                  <span
                    v-if="Number(sucursalIdTemporal) === Number(s.id)"
                    class="auditoria-select-check"
                  >
                    <i class="bi bi-check-circle-fill"></i>
                  </span>
                </div>

                <div class="auditoria-select-meta">
                  <div v-if="s.direccion" class="auditoria-select-line">
                    <i class="bi bi-geo-alt"></i>
                    <span>{{ s.direccion }}</span>
                  </div>

                  <div v-if="s.telefono" class="auditoria-select-line">
                    <i class="bi bi-telephone"></i>
                    <span>{{ s.telefono }}</span>
                  </div>

                  <div v-if="!s.direccion && !s.telefono" class="auditoria-select-line text-muted">
                    <i class="bi bi-info-circle"></i>
                    <span>Sin datos adicionales</span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          <div v-if="!sucursalIdTemporal" class="auditoria-modal-note mt-3">
            Debes seleccionar una sucursal para ver la auditoría.
          </div>
        </template>
      </div>

      <div class="app-modal-footer auditoria-modal-footer">
        <div class="small text-muted">
          {{ sucursalIdTemporal ? 'Sucursal seleccionada lista para usar.' : 'No has seleccionado una sucursal.' }}
        </div>

        <div class="d-flex gap-2 auditoria-modal-actions">
          <button
            type="button"
            class="btn btn-outline-secondary"
            @click="cerrarModalSucursal"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="btn btn-primary px-4"
            @click="confirmarSucursal"
          >
            Usar sucursal
          </button>
        </div>
      </div>
    </div>
  </div>
</Teleport>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import apiClient from '../../api/client'
import { useAuthStore } from '../../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const error = ref('')

const search = ref('')
const modoFiltro = ref('alerta')

const productos = ref([])

// sucursales
const sucursales = ref([])
const sucursalSeleccionada = ref(null)
const mostrarModalSucursal = ref(false)
const sucursalIdTemporal = ref(null)

const esSuperAdmin = computed(() =>
  ['SUPER_ADMIN', 'SYSTEM_OWNER'].includes(authStore.user?.rol),
)
const isSuperAdmin = esSuperAdmin

const isAdmin = computed(() =>
  String(authStore.user?.rol || '').toUpperCase().includes('ADMIN'),
)

const sucursalIdToken = computed(() => authStore.user?.sucursalId ?? null)

const sucursalOperativa = computed(() => {
  if (sucursalIdToken.value) return Number(sucursalIdToken.value)
  if (esSuperAdmin.value && sucursalSeleccionada.value) {
    return Number(sucursalSeleccionada.value)
  }
  return null
})

const puedeOperar = computed(() => !!sucursalOperativa.value)

const labelSucursal = computed(() => {
  const sid = sucursalOperativa.value
  if (!sid) return 'Seleccionar sucursal'
  const s = sucursales.value.find((x) => Number(x.id) === Number(sid))
  return s?.nombre ? s.nombre : `Sucursal ID ${sid}`
})

const sucursalLabel = computed(() => {
  if (!isSuperAdmin.value) return ''
  if (!sucursalSeleccionada.value) return 'Seleccionar sucursal'
  return labelSucursal.value
})

const handleAuthError = (err) => {
  const status = err?.response?.status
  if (status === 401 || status === 403) {
    authStore.logout()
    router.push('/login')
    return true
  }
  return false
}

function fmtQty(n) {
  return Number(n ?? 0).toFixed(2)
}

async function cargarSucursales() {
  try {
    const resp = await apiClient.get('/sucursales')
    sucursales.value = Array.isArray(resp.data) ? resp.data : resp.data?.data ?? []
  } catch (err) {
    if (handleAuthError(err)) return
    console.error(err)
  }
}

function normalizePosResponse(payload) {
  if (Array.isArray(payload)) return payload
  if (Array.isArray(payload?.data)) return payload.data
  if (Array.isArray(payload?.items)) return payload.items
  if (Array.isArray(payload?.results)) return payload.results
  return []
}

function rowFromItem(p) {
  const sid = Number(sucursalOperativa.value)

  const ps = p.productosSucursales || p.productos_sucursales || []
  const rel = Array.isArray(ps)
    ? ps.find((x) => Number(x?.sucursal?.id) === sid)
    : null

  const stock =
    p?.stockSucursal != null
      ? Number(p.stockSucursal)
      : p?.stock != null
        ? Number(p.stock)
        : rel
          ? Number(rel.stock ?? 0)
          : 0

  const stockMinimo =
    p?.stockMinimoSucursal != null
      ? Number(p.stockMinimoSucursal)
      : p?.stockMinimo != null
        ? Number(p.stockMinimo)
        : rel
          ? Number(rel.stockMinimo ?? 0)
          : 0

  return {
    productoId: p.id ?? p.productoId,
    nombre: p.nombre ?? p.productoNombre ?? '',
    codigo: p.codigo ?? p.sku ?? '',
    categoriaNombre: p?.categoria?.nombre ?? p?.categoriaNombre ?? null,
    stock,
    stockMinimo,
  }
}

const rows = computed(() =>
  productos.value.map(rowFromItem).filter((r) => r.productoId != null),
)

const filteredRows = computed(() => {
  const q = (search.value || '').toLowerCase().trim()
  let list = rows.value

  if (q) {
    list = list.filter((r) => {
      const n = String(r.nombre || '').toLowerCase()
      const c = String(r.codigo || '').toLowerCase()
      const cat = String(r.categoriaNombre || '').toLowerCase()
      return n.includes(q) || c.includes(q) || cat.includes(q)
    })
  }

  if (modoFiltro.value === 'alerta') {
    list = list.filter(
      (r) => r.stock < 0 || r.stock === 0 || (r.stock > 0 && r.stock <= r.stockMinimo),
    )
  } else if (modoFiltro.value === 'negativo') {
    list = list.filter((r) => r.stock < 0)
  } else if (modoFiltro.value === 'cero') {
    list = list.filter((r) => r.stock === 0)
  } else if (modoFiltro.value === 'bajo_minimo') {
    list = list.filter((r) => r.stock <= r.stockMinimo)
  }

  return list.sort(
    (a, b) => a.stock - b.stock || String(a.nombre).localeCompare(String(b.nombre)),
  )
})

const countNeg = computed(() => filteredRows.value.filter((r) => r.stock < 0).length)
const countZero = computed(() => filteredRows.value.filter((r) => r.stock === 0).length)
const countLow = computed(() =>
  filteredRows.value.filter((r) => r.stock > 0 && r.stock <= r.stockMinimo).length,
)

function rowClass(r) {
  if (r.stock < 0) return 'table-danger'
  if (r.stock === 0) return 'table-warning'
  if (r.stock > 0 && r.stock <= r.stockMinimo) return 'table-info'
  return ''
}

function rowClassCustom(r) {
  if (r.stock < 0) return 'row-stock-negative'
  if (r.stock === 0) return 'row-stock-zero'
  if (r.stock > 0 && r.stock <= r.stockMinimo) return 'row-stock-low'
  return ''
}

function estadoLabel(r) {
  if (r.stock < 0) return 'Stock negativo'
  if (r.stock === 0) return 'Sin stock'
  if (r.stock > 0 && r.stock <= r.stockMinimo) return 'Bajo mínimo'
  return 'Normal'
}

function badgeEstadoClass(r) {
  if (r.stock < 0) return 'text-bg-danger'
  if (r.stock === 0) return 'text-bg-warning'
  if (r.stock > 0 && r.stock <= r.stockMinimo) return 'text-bg-primary'
  return 'text-bg-success'
}

async function load() {
  if (!puedeOperar.value) {
    productos.value = []
    return
  }

  loading.value = true
  error.value = ''

  try {
    const resp = await apiClient.get('/productos', {
      params: {
        search: (search.value || '').trim() || undefined,
        sucursalId: sucursalOperativa.value,
        limit: 500,
        offset: 0,
        includeZeroStock: 1,
      },
    })

    productos.value = normalizePosResponse(resp.data)
  } catch (err) {
    if (handleAuthError(err)) return
    console.error(err)
    error.value = err?.response?.data?.message || 'Error cargando auditoría'
  } finally {
    loading.value = false
  }
}

function abrirModalSucursal() {
  if (!isSuperAdmin.value) return
  sucursalIdTemporal.value = sucursalSeleccionada.value ?? null
  mostrarModalSucursal.value = true
}

function cerrarModalSucursal() {
  mostrarModalSucursal.value = false
  sucursalIdTemporal.value = null
}

async function confirmarSucursal() {
  if (!sucursalIdTemporal.value) {
    error.value = 'Debes seleccionar una sucursal para operar.'
    return
  }

  sucursalSeleccionada.value = Number(sucursalIdTemporal.value)
  productos.value = []
  cerrarModalSucursal()
  await load()
}

function exportCSV() {
  const sid = sucursalOperativa.value
  const suc = sucursales.value.find((s) => Number(s.id) === Number(sid))
  const sucName = suc?.nombre ? suc.nombre : `Sucursal_${sid}`

  const SEP = ';'
  const header = ['Codigo', 'Nombre', 'Categoria', 'Stock']
  const lines = [header.map(safeCSV).join(SEP)]

  for (const r of filteredRows.value) {
    lines.push(
      [r.codigo || '', r.nombre, r.categoriaNombre || '', fmtQty(r.stock)]
        .map(safeCSV)
        .join(SEP),
    )
  }

  const csvContent = '\uFEFF' + lines.join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `auditoria_existencias_${sucName}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

function safeCSV(value) {
  const s = String(value ?? '')
  if (/["\n;]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

onMounted(async () => {
  if (!authStore.user && localStorage.getItem('access_token')) {
    await authStore.loadUserFromStorage()
  }

  if (!authStore.user) {
    authStore.logout()
    router.push('/login')
    return
  }

  if (esSuperAdmin.value && !sucursalIdToken.value) {
    await cargarSucursales()
    productos.value = []
    return
  }

  if (!sucursalIdToken.value && !esSuperAdmin.value) {
    authStore.logout()
    router.push('/login')
    return
  }

  await cargarSucursales()
  await load()
})
</script>

<style scoped>
.auditoria-topbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.auditoria-kpi {
  text-align: center;
  min-width: 72px;
}

.auditoria-kpi-number {
  font-size: 22px;
  font-weight: 800;
  line-height: 1;
  color: var(--app-text);
}

.auditoria-kpi-label {
  font-size: 11px;
  color: var(--app-text-soft);
  margin-top: 4px;
}

.auditoria-filtros {
  padding: 14px;
  border: 1px solid var(--app-border);
  border-radius: 14px;
  background: linear-gradient(180deg, #ffffff, #f8fafc);
}

.auditoria-summary-badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.auditoria-badge-soft {
  background: #f8fafc;
  color: #334155;
  border: 1px solid rgba(148, 163, 184, 0.22);
  font-weight: 600;
  padding: 6px 10px;
}

.auditoria-table thead th {
  background: #f8fafc;
  border-bottom: 1px solid var(--app-border);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  white-space: nowrap;
}

.auditoria-table tbody tr {
  transition: background 0.18s ease;
}

.auditoria-table tbody tr:hover {
  background: rgba(148, 163, 184, 0.05);
}

.auditoria-table tbody tr.row-stock-negative {
  background: rgba(220, 38, 38, 0.08);
}

.auditoria-table tbody tr.row-stock-zero {
  background: rgba(245, 158, 11, 0.10);
}

.auditoria-table tbody tr.row-stock-low {
  background: rgba(37, 99, 235, 0.08);
}

.auditoria-table tbody tr.row-stock-negative:hover {
  background: rgba(220, 38, 38, 0.12);
}

.auditoria-table tbody tr.row-stock-zero:hover {
  background: rgba(245, 158, 11, 0.14);
}

.auditoria-table tbody tr.row-stock-low:hover {
  background: rgba(37, 99, 235, 0.12);
}

.auditoria-modal {
  max-width: 860px;
}

.auditoria-select-card {
  min-height: 120px;
}

:global(.app-modal-overlay) {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999999;
  padding: 18px;
}

:global(.app-modal) {
  background: white;
  border-radius: 18px;
  width: 95%;
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid rgba(148, 163, 184, 0.18);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
}

:global(.app-modal-header),
:global(.app-modal-footer) {
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

:global(.app-modal-header) {
  border-bottom: 1px solid rgba(148, 163, 184, 0.18);
}

:global(.app-modal-footer) {
  border-top: 1px solid rgba(148, 163, 184, 0.18);
}

:global(.app-modal-body) {
  padding: 14px;
  overflow: auto;
}

@media (max-width: 991.98px) {
  .auditoria-topbar {
    flex-direction: column;
    align-items: stretch;
  }

  .auditoria-topbar-right {
    justify-content: flex-start;
  }
}

@media (max-width: 768px) {
  .auditoria-kpi {
    min-width: 62px;
  }

  .auditoria-kpi-number {
    font-size: 18px;
  }

  .auditoria-summary-badges {
    margin-top: 8px;
  }
}

@media (max-width: 576px) {
  :global(.app-modal-footer) {
    flex-direction: column-reverse;
    align-items: stretch;
  }

  :global(.app-modal-footer .btn) {
    width: 100%;
  }
}


</style>