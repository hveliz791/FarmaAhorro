<template>
  <div class="app-page">
    <div class="container py-4">
      <div class="app-topbar">
        <div>
          <h2 class="app-title mb-1">Transferencias entre sucursales</h2>
          <p class="app-subtitle mb-0">
            Crea, consulta y gestiona transferencias de productos entre sucursales.
          </p>
        </div>

        <div class="app-topbar-actions">
          <button
            class="btn btn-primary"
            @click="abrirModalNueva"
            :disabled="loading || loadingAction"
          >
            Nueva transferencia
          </button>

          <button
            class="btn btn-outline-secondary"
            @click="cargarTodo"
            :disabled="loading || loadingList || loadingAction"
          >
            <span v-if="loading || loadingList" class="spinner-border spinner-border-sm me-2"></span>
            Recargar
          </button>
        </div>
      </div>

      <div v-if="error" class="alert alert-danger mb-3">
        {{ error }}
      </div>

      <div v-if="success" class="alert alert-success mb-3">
        {{ success }}
      </div>

      <!-- LISTADO -->
      <div class="app-card">
        <div class="app-card-body">
          <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
            <div>
              <div class="app-section-title mb-0">Historial</div>
            </div>
          </div>

          <div v-if="loadingList" class="text-muted">
            Cargando transferencias...
          </div>

          <div class="table-responsive" v-else-if="transferencias.length > 0">
            <table class="table table-hover table-sm align-middle app-table">
              <thead>
                <tr>
                  <th style="width: 90px;">ID</th>
                  <th>Fecha</th>
                  <th>Origen</th>
                  <th>Destino</th>
                  <th style="width: 140px;">Estado</th>
                  <th style="width: 260px;" class="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="t in transferencias" :key="t.id">
                  <td>{{ t.id }}</td>
                  <td>{{ (t.fecha || '').slice(0, 10) }}</td>
                  <td>{{ t.sucursalOrigen?.nombre || t.sucursalOrigenId || '-' }}</td>
                  <td>{{ t.sucursalDestino?.nombre || t.sucursalDestinoId || '-' }}</td>
                  <td>
                    <span
                      class="badge"
                      :class="{
                        'text-bg-secondary': t.estado === 'PENDIENTE',
                        'text-bg-success': t.estado === 'ACEPTADA',
                        'text-bg-danger': t.estado === 'RECHAZADA',
                      }"
                    >
                      {{ t.estado || '---' }}
                    </span>
                  </td>

                  <td class="text-end">
                    <div class="btn-group btn-group-sm" role="group">
                      <button class="btn btn-outline-primary" @click="verDetalle(t.id)" :disabled="loadingAction">
                        Ver
                      </button>

                      <button
                        v-if="puedeActuar(t)"
                        class="btn btn-outline-success"
                        @click="aceptarTransferencia(t)"
                        :disabled="loadingAction"
                      >
                        Aceptar
                      </button>

                      <button
                        v-if="puedeActuar(t)"
                        class="btn btn-outline-danger"
                        @click="rechazarTransferencia(t)"
                        :disabled="loadingAction"
                      >
                        Rechazar
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-else class="app-empty-state">
            <i class="bi bi-arrow-left-right app-empty-icon"></i>
            <div class="app-empty-title">Sin transferencias</div>
            <div class="app-empty-text">
              No hay transferencias registradas por el momento.
            </div>
          </div>

          <!-- Detalle -->
          <div v-if="detalleModal" class="mt-4 border-top pt-3">
            <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <h6 class="mb-1">Detalle transferencia #{{ detalleModal.id }}</h6>
                <div class="small text-muted">
                  Estado:
                  <span
                    class="badge"
                    :class="{
                      'text-bg-secondary': detalleModal.estado === 'PENDIENTE',
                      'text-bg-success': detalleModal.estado === 'ACEPTADA',
                      'text-bg-danger': detalleModal.estado === 'RECHAZADA',
                    }"
                  >
                    {{ detalleModal.estado || '---' }}
                  </span>
                </div>
              </div>

              <button class="btn btn-sm btn-outline-secondary" @click="detalleModal = null">
                Cerrar
              </button>
            </div>

            <div class="table-responsive mt-3">
              <table class="table table-sm table-striped align-middle app-table">
                <thead>
                  <tr>
                    <th style="width: 90px;">Prod ID</th>
                    <th>Producto</th>
                    <th style="width: 160px;">Cantidad</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="d in (detalleModal.detalles || [])" :key="d.id">
                    <td>{{ d.producto?.id || d.productoId }}</td>
                    <td>{{ d.producto?.nombre || nombreProducto(d.producto?.id || d.productoId) }}</td>
                    <td>{{ d.cantidad }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="d-flex justify-content-end gap-2 mt-2" v-if="puedeActuar(detalleModal)">
              <button class="btn btn-sm btn-success" @click="aceptarTransferencia(detalleModal)" :disabled="loadingAction">
                <span v-if="loadingAction" class="spinner-border spinner-border-sm me-2"></span>
                Aceptar
              </button>
              <button class="btn btn-sm btn-danger" @click="rechazarTransferencia(detalleModal)" :disabled="loadingAction">
                Rechazar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL NUEVA TRANSFERENCIA -->
    <div v-if="mostrarModalNueva" class="app-modal-overlay" @click.self="cerrarModalNueva">
      <div class="app-modal app-modal-xl">
        <div class="app-modal-header">
          <div>
            <h5 class="mb-0">Nueva transferencia</h5>
            <div class="small text-muted">
              Completa los datos para registrar una transferencia entre sucursales.
            </div>
          </div>
          <button type="button" class="btn-close" @click="cerrarModalNueva"></button>
        </div>

        <div class="app-modal-body">
          <!-- FORM -->
          <div class="row g-3">
            <div class="col-md-4">
              <label class="form-label">Sucursal origen</label>

              <select
                class="form-select"
                v-model.number="form.sucursalOrigenId"
                :disabled="!puedeElegirOrigen || loading || loadingAction"
              >
                <option :value="0" disabled>Selecciona sucursal origen</option>
                <option v-for="s in sucursales" :key="s.id" :value="s.id">
                  {{ s.nombre }} (ID: {{ s.id }})
                </option>
              </select>

              <div class="form-text" v-if="!puedeElegirOrigen">
                Tu rol usa tu sucursal como origen fijo.
              </div>
            </div>

            <div class="col-md-4">
              <label class="form-label">Sucursal destino</label>
              <select
                class="form-select"
                v-model.number="form.sucursalDestinoId"
                :disabled="loading || loadingAction"
              >
                <option :value="0" disabled>Selecciona sucursal destino</option>
                <option v-for="s in sucursalesDestino" :key="s.id" :value="s.id">
                  {{ s.nombre }} (ID: {{ s.id }})
                </option>
              </select>
            </div>

            <div class="col-md-4">
              <label class="form-label">Fecha</label>
              <input
                class="form-control"
                type="date"
                v-model="form.fecha"
                :disabled="loading || loadingAction"
              />
            </div>
          </div>

          <hr class="my-4" />

          <!-- Agregar detalle -->
          <div class="row g-3 align-items-end">
            <div class="col-md-6">
              <label class="form-label">Producto</label>
              <select class="form-select" v-model.number="detalle.productoId" :disabled="loading || loadingAction">
                <option :value="0" disabled>Selecciona producto</option>
                <option v-for="p in productos" :key="p.id" :value="p.id">
                  {{ p.nombre }} (ID: {{ p.id }})
                </option>
              </select>
            </div>

            <div class="col-md-3">
              <label class="form-label">Cantidad</label>
              <input
                class="form-control"
                type="number"
                min="0.01"
                step="0.01"
                v-model.number="detalle.cantidad"
                :disabled="loading || loadingAction"
              />
            </div>

            <div class="col-md-3 d-grid">
              <button
                class="btn btn-primary"
                @click="agregarDetalle"
                :disabled="!puedeAgregarDetalle || loading || loadingAction"
              >
                Agregar
              </button>
            </div>
          </div>

          <!-- Tabla detalles -->
          <div class="table-responsive mt-4" v-if="form.detalles.length">
            <table class="table table-sm table-striped align-middle app-table">
              <thead>
                <tr>
                  <th style="width: 90px;">ID</th>
                  <th>Producto</th>
                  <th style="width: 160px;">Cantidad</th>
                  <th style="width: 110px;" class="text-end">Acción</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(d, idx) in form.detalles" :key="d.productoId">
                  <td>{{ d.productoId }}</td>
                  <td>{{ nombreProducto(d.productoId) }}</td>
                  <td>
                    <input
                      class="form-control form-control-sm"
                      type="number"
                      min="0.01"
                      step="0.01"
                      v-model.number="d.cantidad"
                      :disabled="loading || loadingAction"
                    />
                  </td>
                  <td class="text-end">
                    <button
                      class="btn btn-outline-danger btn-sm"
                      @click="quitarDetalle(idx)"
                      :disabled="loading || loadingAction"
                    >
                      Quitar
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-else class="alert alert-info mt-4 mb-0">
            Agrega al menos un producto para transferir.
          </div>
        </div>

        <div class="app-modal-footer">
          <button class="btn btn-outline-secondary" @click="limpiar" :disabled="loading || loadingAction">
            Limpiar
          </button>

          <div class="d-flex gap-2">
            <button class="btn btn-secondary" @click="cerrarModalNueva" :disabled="loading || loadingAction">
              Cancelar
            </button>

            <button class="btn btn-success" @click="guardar" :disabled="!puedeGuardar || loading || loadingAction">
              <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
              Guardar transferencia
            </button>
          </div>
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

const loading = ref(false)
const loadingList = ref(false)
const loadingAction = ref(false)

const error = ref('')
const success = ref('')

const sucursales = ref([])
const productos = ref([])
const transferencias = ref([])
const detalleModal = ref(null)
const mostrarModalNueva = ref(false)

const hoyISO = () => new Date().toISOString().slice(0, 10)

const form = ref({
  sucursalOrigenId: 0,
  sucursalDestinoId: 0,
  fecha: hoyISO(),
  detalles: [],
})

const detalle = ref({
  productoId: 0,
  cantidad: 1,
})

const puedeElegirOrigen = computed(() => {
  const rol = String(authStore.user?.rol || '').toUpperCase()
  return rol === 'SUPER_ADMIN' || rol === 'SYSTEM_OWNER'
})

const sucursalesDestino = computed(() => {
  return sucursales.value.filter((s) => s.id !== form.value.sucursalOrigenId)
})

const puedeAgregarDetalle = computed(() => {
  return detalle.value.productoId > 0 && Number(detalle.value.cantidad) > 0
})

const puedeGuardar = computed(() => {
  return (
    form.value.sucursalOrigenId > 0 &&
    form.value.sucursalDestinoId > 0 &&
    form.value.sucursalOrigenId !== form.value.sucursalDestinoId &&
    form.value.fecha &&
    form.value.detalles.length > 0
  )
})

function nombreProducto(id) {
  const p = productos.value.find((x) => x.id === id)
  return p ? p.nombre : 'Producto'
}

function limpiarMensajes() {
  error.value = ''
  success.value = ''
}

function limpiar() {
  limpiarMensajes()
  form.value = {
    sucursalOrigenId: puedeElegirOrigen.value ? 0 : (authStore.user?.sucursalId ?? 0),
    sucursalDestinoId: 0,
    fecha: hoyISO(),
    detalles: [],
  }
  detalle.value = { productoId: 0, cantidad: 1 }
}

function abrirModalNueva() {
  limpiar()
  mostrarModalNueva.value = true
}

function cerrarModalNueva() {
  mostrarModalNueva.value = false
}

function agregarDetalle() {
  limpiarMensajes()

  const productoId = Number(detalle.value.productoId)
  const cantidad = Number(detalle.value.cantidad)

  if (!productoId || !cantidad || cantidad <= 0) return

  const idx = form.value.detalles.findIndex((d) => d.productoId === productoId)
  if (idx >= 0) {
    form.value.detalles[idx].cantidad = Number(form.value.detalles[idx].cantidad) + cantidad
  } else {
    form.value.detalles.push({ productoId, cantidad })
  }

  detalle.value = { productoId: 0, cantidad: 1 }
}

function quitarDetalle(index) {
  form.value.detalles.splice(index, 1)
}

function puedeActuar(t) {
  if (!t) return false
  if ((t.estado || '').toUpperCase() !== 'PENDIENTE') return false

  const rol = String(authStore.user?.rol || '').toUpperCase()

  if (rol === 'SUPER_ADMIN' || rol === 'SYSTEM_OWNER') return true

  const userSucursalId = authStore.user?.sucursalId
  const destinoId = t?.sucursalDestino?.id ?? t?.sucursalDestinoId

  return userSucursalId != null && destinoId != null && Number(destinoId) === Number(userSucursalId)
}

async function cargarSucursales() {
  const { data } = await apiClient.get('/sucursales')
  sucursales.value = data
}

async function cargarProductos() {
  const resp = await apiClient.get('/productos', {
    params: { limit: 200, offset: 0 },
  })
  productos.value = resp.data?.data ?? []
}

async function cargarTransferencias() {
  loadingList.value = true
  try {
    const { data } = await apiClient.get('/transferencias')
    transferencias.value = Array.isArray(data) ? data : (data.items || [])
  } finally {
    loadingList.value = false
  }
}

async function cargarTodo() {
  limpiarMensajes()
  await Promise.all([cargarSucursales(), cargarProductos(), cargarTransferencias()])
}

async function guardar() {
  limpiarMensajes()
  loading.value = true
  try {
    if (!puedeElegirOrigen.value) {
      form.value.sucursalOrigenId = authStore.user?.sucursalId ?? 0
    }

    const payload = {
      sucursalOrigenId: Number(form.value.sucursalOrigenId),
      sucursalDestinoId: Number(form.value.sucursalDestinoId),
      fecha: form.value.fecha,
      detalles: form.value.detalles.map((d) => ({
        productoId: Number(d.productoId),
        cantidad: Number(d.cantidad),
      })),
    }

    const { data } = await apiClient.post('/transferencias', payload)

    success.value = `Transferencia creada (#${data?.id ?? 'OK'})`
    await cargarTransferencias()
    limpiar()
    mostrarModalNueva.value = false
  } catch (e) {
    error.value = e?.response?.data?.message || 'Error al guardar transferencia'
  } finally {
    loading.value = false
  }
}

async function verDetalle(id) {
  limpiarMensajes()
  try {
    const { data } = await apiClient.get(`/transferencias/${id}`)
    detalleModal.value = data
  } catch (e) {
    error.value = e?.response?.data?.message || 'No se pudo cargar el detalle'
  }
}

async function aceptarTransferencia(t) {
  limpiarMensajes()
  if (!t?.id) return

  const ok = confirm(`¿Aceptar la transferencia #${t.id}?`)
  if (!ok) return

  loadingAction.value = true
  try {
    const { data } = await apiClient.put(`/transferencias/${t.id}/aceptar`)
    success.value = `Transferencia #${t.id} aceptada`

    await cargarTransferencias()

    if (detalleModal.value?.id === t.id) {
      detalleModal.value = data
    }
  } catch (e) {
    error.value = e?.response?.data?.message || 'No se pudo aceptar la transferencia'
  } finally {
    loadingAction.value = false
  }
}

async function rechazarTransferencia(t) {
  limpiarMensajes()
  if (!t?.id) return

  const motivo = prompt('Motivo del rechazo (opcional):') ?? ''
  const ok = confirm(`¿Rechazar la transferencia #${t.id}?`)
  if (!ok) return

  loadingAction.value = true
  try {
    const payload = { motivo: motivo.trim() || undefined }
    const { data } = await apiClient.put(`/transferencias/${t.id}/rechazar`, payload)

    success.value = `Transferencia #${t.id} rechazada`
    await cargarTransferencias()

    if (detalleModal.value?.id === t.id) {
      detalleModal.value = data
    }
  } catch (e) {
    error.value = e?.response?.data?.message || 'No se pudo rechazar la transferencia'
  } finally {
    loadingAction.value = false
  }
}

onMounted(async () => {
  if (!authStore.user && localStorage.getItem('access_token')) {
    authStore.loadUserFromStorage()
  }
  limpiar()
  await cargarTodo()
})
</script>