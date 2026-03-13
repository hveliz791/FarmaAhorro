<template>
  <div class="app-page kardex-page">
    <div class="container py-4">
      <!-- TOPBAR -->
      <div class="app-topbar kardex-topbar">
        <div>
          <h2 class="app-title mb-1">Kardex</h2>
          <p class="app-subtitle mb-0">
            Consulta movimientos de inventario por producto, fecha y sucursal.
          </p>
        </div>

        <div class="kardex-topbar-right" v-if="movimientos.length > 0">
          <div class="kardex-kpi">
            <div class="kardex-kpi-number">{{ movimientos.length }}</div>
            <div class="kardex-kpi-label">Movimientos</div>
          </div>

          <div class="kardex-kpi">
            <div class="kardex-kpi-number text-success">{{ totalEntradas }}</div>
            <div class="kardex-kpi-label">Entradas</div>
          </div>

          <div class="kardex-kpi">
            <div class="kardex-kpi-number text-danger">{{ totalSalidas }}</div>
            <div class="kardex-kpi-label">Salidas</div>
          </div>

          <div class="kardex-kpi">
            <div class="kardex-kpi-number text-primary">{{ totalAjustes }}</div>
            <div class="kardex-kpi-label">Ajustes</div>
          </div>
        </div>
      </div>

      <!-- SOLO SUPER ADMIN / SYSTEM OWNER -->
      <div v-if="esSuperAdmin" class="app-card mb-3">
        <div class="app-card-body">
          <div class="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div>
              <div class="app-section-title mb-1">Sucursal operativa</div>
              <div class="app-subtitle">
                Selecciona la sucursal que deseas consultar en el kardex.
              </div>
            </div>

            <button
              type="button"
              class="btn btn-outline-dark"
              @click="abrirModalSucursal"
            >
              <i class="bi bi-building me-2"></i>
              {{ sucursalIdSeleccionada ? labelSucursal : 'Seleccionar sucursal' }}
            </button>
          </div>

          <div v-if="!puedeOperar" class="small text-muted mt-3">
            Debes seleccionar una sucursal para ver el kardex.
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
          <div class="kardex-filtros">
            <form class="row g-3" @submit.prevent="buscarKardex">
              <div class="col-lg-4 col-md-6 position-relative">
                <label class="form-label">Producto</label>

                <input
                  v-model="busquedaProducto"
                  type="text"
                  class="form-control"
                  placeholder="Nombre o código del producto"
                  @input="onBuscarProductoChange"
                  @focus="mostrarSugerencias = true"
                  autocomplete="off"
                  :disabled="loading || !puedeOperar"
                />

                <div
                  v-if="mostrarSugerencias && productosFiltrados.length > 0"
                  class="kardex-sugerencias"
                >
                  <button
                    v-for="prod in productosFiltrados"
                    :key="prod.id"
                    type="button"
                    class="kardex-sugerencia-item"
                    @click="seleccionarProducto(prod)"
                  >
                    <div class="fw-semibold">{{ prod.nombre }}</div>
                    <div class="text-muted small">
                      <span v-if="prod.codigo">Código: {{ prod.codigo }} · </span>
                      <span v-if="prod.categoria">{{ prod.categoria.nombre }}</span>
                    </div>
                  </button>
                </div>

                <div v-if="productoSeleccionado" class="form-text">
                  Seleccionado:
                  <strong>{{ productoSeleccionado.nombre }}</strong>
                  <span v-if="productoSeleccionado.codigo">
                    ({{ productoSeleccionado.codigo }})
                  </span>
                </div>

                <div v-if="!puedeOperar" class="form-text text-danger">
                  Selecciona una sucursal para poder buscar.
                </div>
              </div>

              <div class="col-lg-3 col-md-6">
                <label class="form-label">Desde</label>
                <input
                  v-model="filtros.desde"
                  type="date"
                  class="form-control"
                  :disabled="loading || !puedeOperar"
                />
              </div>

              <div class="col-lg-3 col-md-6">
                <label class="form-label">Hasta</label>
                <input
                  v-model="filtros.hasta"
                  type="date"
                  class="form-control"
                  :disabled="loading || !puedeOperar"
                />
              </div>

              <div class="col-lg-2 col-md-6">
                <div class="d-grid gap-2">
                  <button
                    class="btn btn-primary"
                    type="submit"
                    :disabled="loading || !productoSeleccionado || !puedeOperar"
                  >
                    {{ loading ? 'Buscando...' : 'Buscar producto' }}
                  </button>

                  <button
                    class="btn btn-outline-secondary"
                    type="button"
                    :disabled="loading || !filtros.desde || !filtros.hasta || !puedeOperar"
                    @click="buscarKardexRangoGeneral"
                  >
                    {{ loading ? 'Cargando...' : 'Rango general' }}
                  </button>
                </div>
              </div>
            </form>
          </div>

          <div class="form-text mt-3">
            <br>
            <br>
            <br>
         </div>
        </div>
      </div>

      <!-- RESULTADOS -->
      <div class="app-card">
        <div class="app-card-header">
          <div>
            <div class="app-section-title mb-0">Movimientos</div>

            <div v-if="productoSeleccionado" class="app-subtitle">
              Producto:
              <strong>{{ productoSeleccionado.nombre }}</strong>
              <span v-if="productoSeleccionado.codigo">
                ({{ productoSeleccionado.codigo }})
              </span>
            </div>

            <div class="app-subtitle" v-if="puedeOperar">
              Sucursal operativa: <strong>{{ labelSucursal }}</strong>
            </div>
          </div>

          <div class="kardex-header-actions" v-if="movimientos.length > 0">
            <button
              class="btn btn-sm btn-outline-secondary"
              type="button"
              @click="limpiar"
            >
              Limpiar
            </button>
          </div>
        </div>

        <div class="app-card-body">
          <div v-if="error" class="alert alert-danger py-2">{{ error }}</div>

          <div v-if="loading" class="app-empty-state">
            <span class="app-empty-icon">⏳</span>
            <div class="app-empty-title">Cargando movimientos</div>
            <div class="app-empty-text">
              Estamos consultando el kardex con los filtros seleccionados.
            </div>
          </div>

          <div
            v-else-if="movimientos.length === 0 && !error"
            class="app-empty-state"
          >
            <i class="bi bi-journal-text app-empty-icon"></i>
            <div class="app-empty-title">Sin movimientos</div>
            <div class="app-empty-text">
              No hay movimientos para los filtros seleccionados.
            </div>
          </div>

          <div class="table-responsive" v-else>
            <table class="table align-middle mb-0 app-table kardex-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Producto</th>
                  <th>Tipo</th>
                  <th>Documento</th>
                  <th class="text-end">Cantidad</th>
                  <th class="text-end">Stock antes</th>
                  <th class="text-end">Stock después</th>
                  <th>Sucursal</th>
                  <th>Usuario ID</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="mov in movimientos" :key="mov.id">
                  <td class="text-nowrap">{{ formatearFecha(mov.fecha) }}</td>

                  <td>
                    <div class="fw-semibold">
                      {{ mov.producto?.nombre || ('ID ' + (mov.producto?.id ?? mov.productoId ?? '-')) }}
                    </div>
                    <div class="text-muted small">
                      {{ mov.producto?.codigo || 'Sin código' }}
                    </div>
                  </td>

                  <td>
                    <span class="kardex-tipo" :class="tipoClass(mov.tipo)">
                      {{ mov.tipo }}
                    </span>
                  </td>

                  <td>
                    <span class="text-muted">{{ mov.documentoTipo }}</span>
                    <strong> #{{ mov.documentoId }}</strong>
                  </td>

                  <td class="text-end">
                    <span class="kardex-cantidad" :class="tipoClass(mov.tipo)">
                      {{ mov.cantidad }}
                    </span>
                  </td>

                  <td class="text-end">{{ mov.stockAntes }}</td>
                  <td class="text-end fw-semibold">{{ mov.stockDespues }}</td>

                  <td>
                    {{ mov.sucursal?.nombre || ('ID ' + (mov.sucursal?.id ?? mov.sucursalId ?? '-')) }}
                  </td>

                  <td>{{ mov.usuarioId ?? '-' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL SUCURSAL SOLO PARA SUPER ADMIN / SYSTEM OWNER -->
    <Teleport to="body">
      <div
        v-if="mostrarModalSucursal && esSuperAdmin"
        class="app-modal-overlay"
        @click.self="cerrarModalSucursal"
      >
        <div class="app-modal app-modal-lg kardex-modal">
          <div class="app-modal-header kardex-modal-header">
            <div>
              <div class="kardex-modal-eyebrow">Kardex</div>
              <h5 class="mb-1 fw-bold">Seleccionar sucursal</h5>
              <div class="small text-muted">
                Elige la sucursal que deseas usar para consultar movimientos.
              </div>
            </div>

            <button type="button" class="btn-close" @click="cerrarModalSucursal"></button>
          </div>

          <div class="app-modal-body kardex-modal-body">
            <div v-if="sucursales.length === 0" class="app-empty-state">
              <i class="bi bi-building app-empty-icon"></i>
              <div class="app-empty-title">No hay sucursales disponibles</div>
              <div class="app-empty-text">
                Verifica que existan sucursales registradas.
              </div>
            </div>

            <template v-else>
              <div class="kardex-modal-helper mb-3">
                <i class="bi bi-info-circle me-2"></i>
                Selecciona una sucursal para continuar con la consulta del kardex.
              </div>

              <div class="row g-3">
                <div class="col-12 col-md-6" v-for="s in sucursales" :key="s.id">
                  <button
                    type="button"
                    class="sucursal-card"
                    :class="{ active: Number(sucursalIdTemporal) === Number(s.id) }"
                    @click="sucursalIdTemporal = Number(s.id)"
                  >
                    <div class="sucursal-card-top">
                      <div class="sucursal-card-left">
                        <span class="sucursal-card-icon">
                          <i class="bi bi-shop"></i>
                        </span>

                        <div>
                          <div class="sucursal-card-title">{{ s.nombre }}</div>
                          <div class="sucursal-card-subtitle">Sucursal ID {{ s.id }}</div>
                        </div>
                      </div>

                      <span
                        v-if="Number(sucursalIdTemporal) === Number(s.id)"
                        class="sucursal-card-check"
                      >
                        <i class="bi bi-check-circle-fill"></i>
                      </span>
                    </div>

                    <div class="sucursal-card-meta">
                      <div v-if="s.direccion" class="sucursal-card-line">
                        <i class="bi bi-geo-alt"></i>
                        <span>{{ s.direccion }}</span>
                      </div>

                      <div v-if="s.telefono" class="sucursal-card-line">
                        <i class="bi bi-telephone"></i>
                        <span>{{ s.telefono }}</span>
                      </div>

                      <div
                        v-if="!s.direccion && !s.telefono"
                        class="sucursal-card-line text-muted"
                      >
                        <i class="bi bi-info-circle"></i>
                        <span>Sin datos adicionales</span>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <div v-if="!sucursalIdTemporal" class="kardex-modal-note mt-3">
                Debes seleccionar una sucursal para continuar.
              </div>
            </template>
          </div>

          <div class="app-modal-footer kardex-modal-footer">
            <div class="small text-muted">
              {{ sucursalIdTemporal ? 'Sucursal lista para usar.' : 'No has seleccionado una sucursal.' }}
            </div>

            <div class="d-flex gap-2 kardex-modal-actions">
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
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import apiClient from '../../api/client'
import { useAuthStore } from '../../stores/auth'

const authStore = useAuthStore()

// sucursales / seguridad
const sucursales = ref([])
const sucursalIdSeleccionada = ref(null)

// modal sucursal
const mostrarModalSucursal = ref(false)
const sucursalIdTemporal = ref(null)

const esSuperAdmin = computed(() =>
  ['SUPER_ADMIN', 'SYSTEM_OWNER'].includes(authStore.user?.rol),
)

const sucursalIdToken = computed(() => authStore.user?.sucursalId ?? null)

const sucursalOperativa = computed(() => {
  if (sucursalIdToken.value) return Number(sucursalIdToken.value)
  if (esSuperAdmin.value && sucursalIdSeleccionada.value) return Number(sucursalIdSeleccionada.value)
  return null
})

const puedeOperar = computed(() => !!sucursalOperativa.value)

const labelSucursal = computed(() => {
  const sid = sucursalOperativa.value
  if (!sid) return 'Sin sucursal'
  const s = sucursales.value.find((x) => Number(x.id) === Number(sid))
  return s?.nombre ? s.nombre : `Sucursal ID ${sid}`
})

// filtros
const filtros = ref({ desde: '', hasta: '' })

// productos autocomplete
const productos = ref([])
const busquedaProducto = ref('')
const mostrarSugerencias = ref(false)
const productoSeleccionado = ref(null)

// kardex
const movimientos = ref([])
const loading = ref(false)
const error = ref('')

// click fuera
const handleClickOutside = () => {
  if (mostrarSugerencias.value) mostrarSugerencias.value = false
}

const cargarSucursales = async () => {
  try {
    const resp = await apiClient.get('/sucursales')
    sucursales.value = Array.isArray(resp.data) ? resp.data : resp.data?.data ?? []
  } catch (err) {
    console.error('Error al cargar sucursales:', err)
  }
}

const cargarProductos = async () => {
  if (!puedeOperar.value) {
    productos.value = []
    return
  }

  try {
    const resp = await apiClient.get('/productos', {
      params: {
        limit: 400,
        offset: 0,
        sucursalId: sucursalOperativa.value,
      },
    })
    productos.value = resp.data?.data ?? []
  } catch (err) {
    console.error('Error al cargar productos para kardex:', err)
  }
}

onMounted(async () => {
  if (!authStore.user && localStorage.getItem('access_token')) {
    await authStore.loadUserFromStorage()
  }

  window.addEventListener('click', handleClickOutside)

  await cargarSucursales()

  if (esSuperAdmin.value && !sucursalIdToken.value) {
    productos.value = []
    movimientos.value = []
    return
  }

  if (!sucursalIdToken.value && !esSuperAdmin.value) {
    productos.value = []
    movimientos.value = []
    error.value = 'No tienes sucursal asignada.'
    return
  }

  await cargarProductos()
})

onBeforeUnmount(() => {
  window.removeEventListener('click', handleClickOutside)
})

watch(sucursalIdSeleccionada, async () => {
  productoSeleccionado.value = null
  busquedaProducto.value = ''
  movimientos.value = []
  error.value = ''
  await cargarProductos()
})

const productosFiltrados = computed(() => {
  const term = busquedaProducto.value.trim().toLowerCase()
  if (!term) return []
  return productos.value
    .filter((p) => ((p.nombre || '') + ' ' + (p.codigo || '')).toLowerCase().includes(term))
    .slice(0, 10)
})

const totalEntradas = computed(() =>
  movimientos.value.filter((m) => String(m.tipo || '').toUpperCase().includes('ENTRADA')).length,
)

const totalSalidas = computed(() =>
  movimientos.value.filter((m) => String(m.tipo || '').toUpperCase().includes('SALIDA')).length,
)

const totalAjustes = computed(() =>
  movimientos.value.filter((m) => String(m.tipo || '').toUpperCase().includes('AJUSTE')).length,
)

const onBuscarProductoChange = () => {
  error.value = ''
  productoSeleccionado.value = null
  mostrarSugerencias.value = true
}

const seleccionarProducto = (prod) => {
  productoSeleccionado.value = prod
  busquedaProducto.value = `${prod.nombre}${prod.codigo ? ' (' + prod.codigo + ')' : ''}`
  mostrarSugerencias.value = false
}

const formatearFecha = (isoString) => {
  if (!isoString) return '-'
  const d = new Date(isoString)
  if (Number.isNaN(d.getTime())) return isoString
  return d.toLocaleString()
}

const limpiar = () => {
  movimientos.value = []
  error.value = ''
}

const buscarKardex = async () => {
  error.value = ''
  movimientos.value = []

  if (!puedeOperar.value) {
    error.value = 'Selecciona una sucursal para consultar.'
    return
  }

  if (!productoSeleccionado.value) {
    error.value = 'Debes seleccionar un producto de la lista.'
    return
  }

  loading.value = true

  try {
    const productoId = productoSeleccionado.value.id

    let url = `/kardex/producto/${productoId}`
    const params = new URLSearchParams()

    params.append('sucursalId', String(sucursalOperativa.value))

    if (filtros.value.desde && filtros.value.hasta) {
      params.append('desde', filtros.value.desde)
      params.append('hasta', filtros.value.hasta)
      url = `/kardex/producto/${productoId}/rango`
    }

    const resp = await apiClient.get(`${url}?${params.toString()}`)
    movimientos.value = Array.isArray(resp.data) ? resp.data : (resp.data?.data ?? [])
  } catch (err) {
    console.error(err)
    error.value =
      err?.response?.data?.message || 'Error al cargar el kardex. Verifica permisos y datos.'
  } finally {
    loading.value = false
  }
}

const buscarKardexRangoGeneral = async () => {
  error.value = ''
  movimientos.value = []

  if (!puedeOperar.value) {
    error.value = 'Selecciona una sucursal para consultar.'
    return
  }

  if (!filtros.value.desde || !filtros.value.hasta) {
    error.value = 'Debes indicar un rango de fechas (desde y hasta).'
    return
  }

  loading.value = true

  try {
    const params = new URLSearchParams()
    params.append('desde', filtros.value.desde)
    params.append('hasta', filtros.value.hasta)
    params.append('sucursalId', String(sucursalOperativa.value))

    const url = `/kardex/rango?${params.toString()}`
    const resp = await apiClient.get(url)

    movimientos.value = Array.isArray(resp.data) ? resp.data : (resp.data?.data ?? [])
  } catch (err) {
    console.error('Error en buscarKardexRangoGeneral:', err)
    error.value =
      err?.response?.data?.message || 'Error al cargar el kardex general por rango.'
  } finally {
    loading.value = false
  }
}

const abrirModalSucursal = () => {
  if (!esSuperAdmin.value) return
  sucursalIdTemporal.value = sucursalIdSeleccionada.value ?? null
  mostrarModalSucursal.value = true
}

const cerrarModalSucursal = () => {
  mostrarModalSucursal.value = false
  sucursalIdTemporal.value = null
}

const confirmarSucursal = () => {
  if (!esSuperAdmin.value) return

  if (!sucursalIdTemporal.value) {
    error.value = 'Debes seleccionar una sucursal para consultar.'
    return
  }

  sucursalIdSeleccionada.value = Number(sucursalIdTemporal.value)
  mostrarModalSucursal.value = false
}

const tipoClass = (tipo) => {
  const t = String(tipo || '').toUpperCase()
  if (t.includes('ENTRADA')) return 'entrada'
  if (t.includes('SALIDA')) return 'salida'
  if (t.includes('AJUSTE')) return 'ajuste'
  return 'normal'
}
</script>

<style scoped>
.kardex-topbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.kardex-kpi {
  text-align: center;
  min-width: 72px;
}

.kardex-kpi-number {
  font-size: 22px;
  font-weight: 800;
  line-height: 1;
  color: var(--app-text);
}

.kardex-kpi-label {
  font-size: 11px;
  color: var(--app-text-soft);
  margin-top: 4px;
}

.kardex-filtros {
  padding: 14px;
  border: 1px solid var(--app-border);
  border-radius: 14px;
  background: linear-gradient(180deg, #ffffff, #f8fafc);
}

.kardex-sugerencias {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  z-index: 1050;
  max-height: 260px;
  overflow-y: auto;
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.18);
  border-radius: 14px;
  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.10);
  padding: 6px;
}

.kardex-sugerencia-item {
  width: 100%;
  text-align: left;
  border: none;
  background: transparent;
  border-radius: 10px;
  padding: 10px 12px;
  transition: background .18s ease;
}

.kardex-sugerencia-item:hover {
  background: rgba(148, 163, 184, 0.08);
}

.kardex-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.kardex-table thead th {
  background: #f8fafc;
  border-bottom: 1px solid var(--app-border);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: .03em;
  white-space: nowrap;
}

.kardex-table tbody tr {
  transition: background .18s ease;
}

.kardex-table tbody tr:hover {
  background: rgba(148, 163, 184, 0.06);
}

.kardex-tipo {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}

.kardex-tipo.entrada {
  background: rgba(22, 163, 74, .12);
  color: #15803d;
}

.kardex-tipo.salida {
  background: rgba(220, 38, 38, .12);
  color: #b91c1c;
}

.kardex-tipo.ajuste {
  background: rgba(37, 99, 235, .12);
  color: #1d4ed8;
}

.kardex-tipo.normal {
  background: rgba(148, 163, 184, .14);
  color: #475569;
}

.kardex-cantidad {
  font-weight: 800;
}

.kardex-cantidad.entrada {
  color: #15803d;
}

.kardex-cantidad.salida {
  color: #b91c1c;
}

.kardex-cantidad.ajuste {
  color: #1d4ed8;
}

.kardex-cantidad.normal {
  color: #334155;
}

.kardex-modal {
  max-width: 920px;
}

.kardex-modal-header {
  padding: 18px 20px 14px;
  background: linear-gradient(180deg, #ffffff, #f8fafc);
}

.kardex-modal-eyebrow {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--app-primary, #2563eb);
  margin-bottom: 4px;
}

.kardex-modal-body {
  padding: 18px 20px;
  background: #fcfdff;
}

.kardex-modal-footer {
  padding: 14px 20px;
  background: #ffffff;
}

.kardex-modal-helper {
  display: flex;
  align-items: center;
  padding: 10px 12px;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: #f8fafc;
  border-radius: 12px;
  color: #475569;
  font-size: 13px;
}

.kardex-modal-note {
  font-size: 12px;
  color: #64748b;
}

.kardex-modal-actions .btn {
  min-width: 140px;
}

.sucursal-card {
  width: 100%;
  text-align: left;
  border: 1px solid rgba(148, 163, 184, .18);
  background: linear-gradient(180deg, #ffffff, #f8fafc);
  border-radius: 18px;
  padding: 16px;
  transition: .18s ease;
  box-shadow: 0 6px 16px rgba(15, 23, 42, .04);
  min-height: 140px;
}

.sucursal-card:hover {
  transform: translateY(-2px);
  border-color: rgba(37, 99, 235, .24);
  box-shadow: 0 12px 20px rgba(15, 23, 42, .07);
}

.sucursal-card.active {
  border-color: rgba(37, 99, 235, .45);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, .10);
  background: linear-gradient(180deg, #eff6ff, #f8fafc);
}

.sucursal-card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 14px;
}

.sucursal-card-left {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.sucursal-card-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #eff6ff;
  color: #2563eb;
  font-size: 16px;
  flex-shrink: 0;
}

.sucursal-card-title {
  font-size: 15px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}

.sucursal-card-subtitle {
  font-size: 12px;
  color: #64748b;
  margin-top: 3px;
}

.sucursal-card-check {
  color: #2563eb;
  font-size: 18px;
}

.sucursal-card-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sucursal-card-line {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  font-size: 13px;
  color: #334155;
}

.sucursal-card-line i {
  color: #94a3b8;
  margin-top: 2px;
  flex-shrink: 0;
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
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

:global(.app-modal-body) {
  overflow: auto;
}

@media (max-width: 991.98px) {
  .kardex-topbar {
    flex-direction: column;
    align-items: stretch;
  }

  .kardex-topbar-right {
    justify-content: flex-start;
  }
}

@media (max-width: 768px) {
  .kardex-kpi {
    min-width: 62px;
  }

  .kardex-kpi-number {
    font-size: 18px;
  }
}

@media (max-width: 576px) {
  .kardex-modal-header,
  .kardex-modal-body,
  .kardex-modal-footer {
    padding-left: 14px;
    padding-right: 14px;
  }

  .kardex-modal-footer {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .kardex-modal-actions {
    width: 100%;
    flex-direction: column-reverse;
  }

  .kardex-modal-actions .btn {
    width: 100%;
    min-width: 0;
  }

  .sucursal-card {
    min-height: auto;
  }
}
</style>