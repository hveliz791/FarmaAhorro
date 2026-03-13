<template>
  <div class="app-page">
    <div class="container py-4">
      <div class="app-topbar">
        <div>
          <h2 class="app-title mb-1">Sucursales</h2>
          <p class="app-subtitle mb-0">
            Administra sucursales, estados y datos generales del sistema.
          </p>
        </div>

        <div class="app-topbar-actions">
          <button
            v-if="esSuperAdmin"
            class="btn btn-primary"
            @click="abrirCrear"
          >
            Nueva sucursal
          </button>

          <button
            class="btn btn-sm btn-outline-secondary"
            @click="cargarSucursales"
            :disabled="loading"
          >
            {{ loading ? 'Cargando...' : 'Recargar' }}
          </button>
        </div>
      </div>

      <div v-if="error" class="alert alert-danger mb-3">
        {{ error }}
      </div>

      <div v-if="mensaje" class="alert alert-success mb-3">
        {{ mensaje }}
      </div>

      <div v-if="!esSuperAdmin" class="alert alert-warning">
        Solo <strong>SUPER_ADMIN</strong> puede crear, editar o desactivar sucursales.
      </div>

      <div class="app-card">
        <div class="app-card-body">
          <div class="app-section-title mb-2">Listado</div>

          <div v-if="loading" class="text-muted">Cargando...</div>

          <div class="table-responsive" v-if="sucursales.length > 0">
            <table class="table table-sm table-striped align-middle app-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Dirección</th>
                  <th>Teléfono</th>
                  <th>Activo</th>
                  <th class="text-center">Acciones</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="s in sucursales" :key="s.id">
                  <td>{{ s.id }}</td>
                  <td>{{ s.nombre }}</td>
                  <td>{{ s.direccion ?? '-' }}</td>
                  <td>{{ s.telefono ?? '-' }}</td>
                  <td>
                    <span class="badge" :class="s.activo ? 'bg-success' : 'bg-danger'">
                      {{ s.activo ? 'SI' : 'NO' }}
                    </span>
                  </td>

                  <td class="text-center">
                    <div class="btn-group btn-group-sm">
                      <button
                        class="btn btn-outline-primary"
                        @click="abrirEditar(s)"
                        :disabled="!esSuperAdmin"
                      >
                        Editar
                      </button>

                      <button
                        class="btn btn-outline-danger"
                        @click="desactivarSucursal(s)"
                        :disabled="!esSuperAdmin || deletingId === s.id || !s.activo"
                        title="Desactiva (soft delete)"
                      >
                        <span v-if="deletingId === s.id">...</span>
                        <span v-else>Desactivar</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-if="!loading && sucursales.length === 0" class="app-empty-state">
            <i class="bi bi-building app-empty-icon"></i>
            <div class="app-empty-title">No hay sucursales</div>
            <div class="app-empty-text">No hay sucursales para mostrar.</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal crear -->
    <div
      v-if="mostrarCrear"
      class="app-modal-overlay"
      @click.self="cerrarCrear"
    >
      <div class="app-modal app-modal-lg">
        <div class="app-modal-header">
          <h5 class="mb-0">Crear sucursal</h5>
          <button type="button" class="btn-close" @click="cerrarCrear"></button>
        </div>

        <div class="app-modal-body">
          <div class="row g-2">
            <div class="col-md-6">
              <label class="form-label small">Nombre</label>
              <input
                v-model="form.nombre"
                class="form-control form-control-sm"
                placeholder="Ej: Central"
              />
            </div>

            <div class="col-md-6">
              <label class="form-label small">Teléfono (opcional)</label>
              <input
                v-model="form.telefono"
                class="form-control form-control-sm"
                placeholder="Ej: 5555-5555"
              />
            </div>

            <div class="col-12">
              <label class="form-label small">Dirección (opcional)</label>
              <input
                v-model="form.direccion"
                class="form-control form-control-sm"
                placeholder="Ej: 3a avenida..."
              />
            </div>

            <div class="col-md-4">
              <label class="form-label small">Activo</label>
              <select v-model="form.activo" class="form-select form-select-sm">
                <option :value="true">SI</option>
                <option :value="false">NO</option>
              </select>
            </div>
          </div>

          <div v-if="createError" class="alert alert-danger mt-3 mb-0">
            {{ createError }}
          </div>
        </div>

        <div class="app-modal-footer">
          <button class="btn btn-secondary" @click="cerrarCrear" :disabled="creating">
            Cancelar
          </button>
          <button class="btn btn-success" @click="crearSucursal" :disabled="creating">
            {{ creating ? 'Creando...' : 'Crear sucursal' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal editar -->
    <div
      v-if="editSucursal"
      class="app-modal-overlay"
      @click.self="cerrarEditar"
    >
      <div class="app-modal app-modal-lg">
        <div class="app-modal-header">
          <h5 class="mb-0">Editar sucursal #{{ editSucursal.id }}</h5>
          <button type="button" class="btn-close" @click="cerrarEditar"></button>
        </div>

        <div class="app-modal-body">
          <div class="row g-2">
            <div class="col-md-6">
              <label class="form-label small">Nombre</label>
              <input v-model="editForm.nombre" class="form-control form-control-sm" />
            </div>

            <div class="col-md-6">
              <label class="form-label small">Teléfono</label>
              <input v-model="editForm.telefono" class="form-control form-control-sm" />
            </div>

            <div class="col-12">
              <label class="form-label small">Dirección</label>
              <input v-model="editForm.direccion" class="form-control form-control-sm" />
            </div>

            <div class="col-md-4">
              <label class="form-label small">Activo</label>
              <select v-model="editForm.activo" class="form-select form-select-sm">
                <option :value="true">SI</option>
                <option :value="false">NO</option>
              </select>
            </div>
          </div>

          <div v-if="editError" class="alert alert-danger mt-2 py-2 mb-0">
            {{ editError }}
          </div>
          <div v-if="editMsg" class="alert alert-success mt-2 py-2 mb-0">
            {{ editMsg }}
          </div>
        </div>

        <div class="app-modal-footer">
          <button class="btn btn-secondary" @click="cerrarEditar">Cerrar</button>
          <button class="btn btn-primary" @click="guardarEdicion" :disabled="savingEdit">
            {{ savingEdit ? 'Guardando...' : 'Guardar' }}
          </button>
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

const sucursales = ref([])
const loading = ref(false)
const creating = ref(false)
const deletingId = ref(null)

const error = ref('')
const mensaje = ref('')

const mostrarCrear = ref(false)
const createError = ref('')

const form = ref({
  nombre: '',
  direccion: '',
  telefono: '',
  activo: true,
})

const esSuperAdmin = computed(() =>
  ['SUPER_ADMIN', 'SYSTEM_OWNER'].includes(authStore.user?.rol),
)

const cargarSucursales = async () => {
  loading.value = true
  error.value = ''
  try {
    const resp = await apiClient.get('/sucursales')
    sucursales.value = Array.isArray(resp.data) ? resp.data : []
  } catch (err) {
    console.error(err)
    error.value = err?.response?.data?.message || 'Error cargando sucursales'
  } finally {
    loading.value = false
  }
}

const resetCrearForm = () => {
  form.value = {
    nombre: '',
    direccion: '',
    telefono: '',
    activo: true,
  }
  createError.value = ''
}

const abrirCrear = () => {
  resetCrearForm()
  mostrarCrear.value = true
}

const cerrarCrear = () => {
  mostrarCrear.value = false
  createError.value = ''
}

const crearSucursal = async () => {
  createError.value = ''
  error.value = ''
  mensaje.value = ''

  if (!form.value.nombre.trim()) {
    createError.value = 'Nombre requerido'
    return
  }

  const payload = {
    nombre: form.value.nombre.trim(),
    direccion: form.value.direccion?.trim() || null,
    telefono: form.value.telefono?.trim() || null,
    activo: Boolean(form.value.activo),
  }

  creating.value = true
  try {
    await apiClient.post('/sucursales', payload)
    mensaje.value = 'Sucursal creada correctamente'
    cerrarCrear()
    await cargarSucursales()
  } catch (err) {
    console.error(err)
    createError.value = err?.response?.data?.message || 'Error creando sucursal'
  } finally {
    creating.value = false
  }
}

const desactivarSucursal = async (s) => {
  if (!s?.id) return

  const ok = window.confirm(
    `¿Seguro que deseas desactivar la sucursal #${s.id} (${s.nombre})?`
  )
  if (!ok) return

  deletingId.value = s.id
  error.value = ''
  mensaje.value = ''

  try {
    await apiClient.delete(`/sucursales/${s.id}`)
    mensaje.value = `Sucursal #${s.id} desactivada.`
    await cargarSucursales()
  } catch (err) {
    console.error(err)
    error.value = err?.response?.data?.message || 'No se pudo desactivar la sucursal'
  } finally {
    deletingId.value = null
  }
}

// editar
const editSucursal = ref(null)
const editForm = ref({
  nombre: '',
  direccion: '',
  telefono: '',
  activo: true,
})
const editError = ref('')
const editMsg = ref('')
const savingEdit = ref(false)

const abrirEditar = (s) => {
  editError.value = ''
  editMsg.value = ''
  editSucursal.value = s

  editForm.value = {
    nombre: s.nombre ?? '',
    direccion: s.direccion ?? '',
    telefono: s.telefono ?? '',
    activo: Boolean(s.activo),
  }
}

const cerrarEditar = () => {
  editSucursal.value = null
}

const guardarEdicion = async () => {
  if (!editSucursal.value?.id) return

  editError.value = ''
  editMsg.value = ''

  if (!editForm.value.nombre.trim()) {
    editError.value = 'Nombre requerido'
    return
  }

  const payload = {
    nombre: editForm.value.nombre.trim(),
    direccion: editForm.value.direccion?.trim() || null,
    telefono: editForm.value.telefono?.trim() || null,
    activo: Boolean(editForm.value.activo),
  }

  savingEdit.value = true
  try {
    await apiClient.put(`/sucursales/${editSucursal.value.id}`, payload)
    editMsg.value = 'Sucursal actualizada'
    await cargarSucursales()
  } catch (err) {
    console.error(err)
    editError.value = err?.response?.data?.message || 'Error actualizando sucursal'
  } finally {
    savingEdit.value = false
  }
}

onMounted(() => {
  if (!authStore.user && localStorage.getItem('access_token')) {
    authStore.loadUserFromStorage()
  }
  cargarSucursales()
})
</script>