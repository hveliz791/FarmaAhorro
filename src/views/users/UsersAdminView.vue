<template>
  <div class="app-page">
    <div class="container py-4">
      <div class="app-topbar">
        <div>
          <h2 class="app-title mb-1">Usuarios</h2>
          <p class="app-subtitle mb-0">
            Administración de usuarios, roles y accesos del sistema.
          </p>
        </div>

        <div class="app-topbar-actions">
          <button class="btn btn-primary" @click="abrirCrear">
            Nuevo usuario
          </button>

          <button class="btn btn-sm btn-outline-secondary" @click="cargarUsuarios" :disabled="loading">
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

      <div class="app-card">
        <div class="app-card-body">
          <div class="app-section-title mb-2">Listado</div>

          <div v-if="loading" class="text-muted">Cargando...</div>

          <div class="table-responsive" v-if="usuarios.length > 0">
            <table class="table table-sm table-striped align-middle app-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nombre</th>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Sucursal</th>
                  <th>Activo</th>
                  <th class="text-center">Acciones</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="u in usuarios" :key="u.id">
                  <td>{{ u.id }}</td>
                  <td>{{ u.nombre }}</td>
                  <td>{{ u.email }}</td>
                  <td><span class="badge bg-secondary">{{ u.rol }}</span></td>
                  <td>{{ u.sucursalId ?? '-' }}</td>
                  <td>
                    <span class="badge" :class="u.activo ? 'bg-success' : 'bg-danger'">
                      {{ u.activo ? 'SI' : 'NO' }}
                    </span>
                  </td>

                  <td class="text-center">
                    <div class="btn-group btn-group-sm">
                      <button class="btn btn-outline-primary" @click="abrirEditar(u)">
                        Editar
                      </button>
                      <button
                        class="btn"
                        :class="u.activo ? 'btn-outline-danger' : 'btn-outline-success'"
                        @click="toggleActivo(u)"
                        :disabled="togglingId === u.id"
                      >
                        <span v-if="togglingId === u.id">...</span>
                        <span v-else>{{ u.activo ? 'Desactivar' : 'Activar' }}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div v-if="!loading && usuarios.length === 0" class="app-empty-state">
            <i class="bi bi-people app-empty-icon"></i>
            <div class="app-empty-title">No hay usuarios</div>
            <div class="app-empty-text">No hay usuarios para mostrar.</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal crear -->
    <div v-if="mostrarCrear" class="app-modal-overlay" @click.self="cerrarCrear">
      <div class="app-modal app-modal-lg">
        <div class="app-modal-header">
          <h5 class="mb-0">Crear usuario</h5>
          <button type="button" class="btn-close" @click="cerrarCrear"></button>
        </div>

        <div class="app-modal-body">
          <div class="row g-2">
            <div class="col-md-4">
              <label class="form-label small">Nombre</label>
              <input
                v-model="form.nombre"
                class="form-control form-control-sm"
                placeholder="Nombre completo"
              />
            </div>

            <div class="col-md-4">
              <label class="form-label small">Usuario (antes email)</label>
              <input
                v-model="form.email"
                class="form-control form-control-sm"
                placeholder="Ej: juan, cajero1, admin1"
              />
              <div class="form-text">
                Tu backend ahora lo trata como string (sin formato correo).
              </div>
            </div>

            <div class="col-md-4">
              <label class="form-label small">Contraseña</label>
              <input
                v-model="form.password"
                type="password"
                class="form-control form-control-sm"
                placeholder="mínimo 6"
              />
            </div>

            <div class="col-md-4">
              <label class="form-label small">Confirmar contraseña</label>
              <input
                v-model="form.password2"
                type="password"
                class="form-control form-control-sm"
                placeholder="repite la contraseña"
              />
            </div>

            <div class="col-md-4">
              <label class="form-label small">Rol</label>
              <select v-model="form.rol" class="form-select form-select-sm">
                <option value="VENTAS">VENTAS</option>
                <option value="COMPRAS">COMPRAS</option>
                <option value="BODEGA">BODEGA</option>
                <option value="GERENCIA">GERENCIA</option>
                <option value="ADMIN">ADMIN</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
              <div class="form-text">
                Si eres <strong>ADMIN</strong>, el backend bloqueará ADMIN/SUPER_ADMIN.
              </div>
            </div>

            <div class="col-md-4">
              <label class="form-label small">Sucursal ID (solo SUPER_ADMIN)</label>
              <input
                v-model.number="form.sucursalId"
                type="number"
                min="1"
                class="form-control form-control-sm"
                placeholder="Ej: 1"
                :disabled="authStore.user?.rol !== 'SUPER_ADMIN' && authStore.user?.rol !== 'SYSTEM_OWNER'"
              />
              <div class="form-text">
                ADMIN no puede escoger sucursal, se fuerza a la del token.
              </div>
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
          <button class="btn btn-success" @click="crearUsuario" :disabled="creating">
            {{ creating ? 'Creando...' : 'Crear usuario' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Modal editar -->
    <div v-if="editUser" class="app-modal-overlay" @click.self="cerrarEditar">
      <div class="app-modal app-modal-lg">
        <div class="app-modal-header">
          <h5 class="mb-0">Editar usuario #{{ editUser.id }}</h5>
          <button type="button" class="btn-close" @click="cerrarEditar"></button>
        </div>

        <div class="app-modal-body">
          <div class="row g-2">
            <div class="col-md-6">
              <label class="form-label small">Nombre</label>
              <input v-model="editForm.nombre" class="form-control form-control-sm" />
            </div>

            <div class="col-md-6">
              <label class="form-label small">Usuario</label>
              <input v-model="editForm.email" class="form-control form-control-sm" />
            </div>

            <div class="col-md-6">
              <label class="form-label small">Rol</label>
              <select v-model="editForm.rol" class="form-select form-select-sm">
                <option value="VENTAS">VENTAS</option>
                <option value="COMPRAS">COMPRAS</option>
                <option value="BODEGA">BODEGA</option>
                <option value="GERENCIA">GERENCIA</option>
                <option value="ADMIN">ADMIN</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
              <div class="form-text">
                Si eres ADMIN, el backend no te dejará cambiar rol/sucursal/email.
              </div>
            </div>

            <div class="col-md-6">
              <label class="form-label small">Sucursal ID</label>
              <input
                v-model.number="editForm.sucursalId"
                type="number"
                min="1"
                class="form-control form-control-sm"
              />
              <div class="form-text">
                Solo SUPER_ADMIN debería mover usuarios de sucursal.
              </div>
            </div>

            <div class="col-md-6">
              <label class="form-label small">Nueva contraseña (opcional)</label>
              <input
                v-model="editForm.password"
                type="password"
                class="form-control form-control-sm"
              />
            </div>

            <div class="col-md-6">
              <label class="form-label small">Confirmar nueva contraseña</label>
              <input
                v-model="editForm.password2"
                type="password"
                class="form-control form-control-sm"
              />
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
import { onMounted, ref } from 'vue'
import apiClient from '../../api/client'
import { useAuthStore } from '../../stores/auth'

const authStore = useAuthStore()

const usuarios = ref([])
const loading = ref(false)
const creating = ref(false)
const error = ref('')
const mensaje = ref('')
const togglingId = ref(null)

const mostrarCrear = ref(false)
const createError = ref('')

const form = ref({
  nombre: '',
  email: '',
  password: '',
  password2: '',
  rol: 'VENTAS',
  sucursalId: null,
})

const cargarUsuarios = async () => {
  loading.value = true
  error.value = ''
  try {
    const resp = await apiClient.get('/users')
    usuarios.value = resp.data
  } catch (err) {
    console.error(err)
    error.value = err?.response?.data?.message || 'Error cargando usuarios'
  } finally {
    loading.value = false
  }
}

const resetCrearForm = () => {
  form.value = {
    nombre: '',
    email: '',
    password: '',
    password2: '',
    rol: 'VENTAS',
    sucursalId: null,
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

const crearUsuario = async () => {
  createError.value = ''
  error.value = ''
  mensaje.value = ''

  if (!form.value.nombre.trim()) return (createError.value = 'Nombre requerido')
  if (!form.value.email.trim()) return (createError.value = 'Usuario requerido')
  if (!form.value.password || form.value.password.length < 6) {
    return (createError.value = 'Password mínimo 6 caracteres')
  }
  if (form.value.password !== form.value.password2) {
    return (createError.value = 'Las contraseñas no coinciden')
  }

  const payload = {
    nombre: form.value.nombre.trim(),
    email: form.value.email.trim(),
    password: form.value.password,
    rol: form.value.rol,
  }

  if (authStore.user?.rol === 'SUPER_ADMIN' || authStore.user?.rol === 'SYSTEM_OWNER') {
    if (form.value.sucursalId) {
      payload.sucursalId = Number(form.value.sucursalId)
    }
  }

  creating.value = true
  try {
    await apiClient.post('/users', payload)
    mensaje.value = 'Usuario creado correctamente'
    cerrarCrear()
    await cargarUsuarios()
  } catch (err) {
    console.error(err)
    createError.value = err?.response?.data?.message || 'Error creando usuario'
  } finally {
    creating.value = false
  }
}

const toggleActivo = async (u) => {
  if (!u?.id) return

  const accion = u.activo ? 'desactivar' : 'activar'
  const ok = window.confirm(`¿Seguro que deseas ${accion} el usuario #${u.id}?`)
  if (!ok) return

  togglingId.value = u.id
  error.value = ''
  mensaje.value = ''

  try {
    if (u.activo) {
      await apiClient.delete(`/users/${u.id}`)
      mensaje.value = `Usuario #${u.id} desactivado.`
    } else {
      await apiClient.put(`/users/${u.id}`, { activo: true })
      mensaje.value = `Usuario #${u.id} activado.`
    }
    await cargarUsuarios()
  } catch (err) {
    console.error(err)
    error.value = err?.response?.data?.message || 'No se pudo cambiar el estado del usuario'
  } finally {
    togglingId.value = null
  }
}

const editUser = ref(null)
const editForm = ref({
  nombre: '',
  email: '',
  rol: 'VENTAS',
  sucursalId: null,
  password: '',
  password2: '',
})
const editError = ref('')
const editMsg = ref('')
const savingEdit = ref(false)

const abrirEditar = (u) => {
  editError.value = ''
  editMsg.value = ''
  editUser.value = u
  editForm.value = {
    nombre: u.nombre ?? '',
    email: u.email ?? '',
    rol: u.rol ?? 'VENTAS',
    sucursalId: u.sucursalId ?? null,
    password: '',
    password2: '',
  }
}

const cerrarEditar = () => {
  editUser.value = null
}

const guardarEdicion = async () => {
  if (!editUser.value?.id) return

  editError.value = ''
  editMsg.value = ''

  if (!editForm.value.nombre.trim()) return (editError.value = 'Nombre requerido')
  if (!editForm.value.email.trim()) return (editError.value = 'Usuario requerido')

  if (editForm.value.password || editForm.value.password2) {
    if ((editForm.value.password || '').length < 6) {
      return (editError.value = 'Password mínimo 6')
    }
    if (editForm.value.password !== editForm.value.password2) {
      return (editError.value = 'Las contraseñas no coinciden')
    }
  }

  const payload = {
    nombre: editForm.value.nombre.trim(),
    email: editForm.value.email.trim(),
    rol: editForm.value.rol,
    sucursalId: editForm.value.sucursalId ? Number(editForm.value.sucursalId) : null,
  }

  if (editForm.value.password) payload.password = editForm.value.password

  savingEdit.value = true
  try {
    await apiClient.put(`/users/${editUser.value.id}`, payload)
    editMsg.value = 'Usuario actualizado'
    await cargarUsuarios()
  } catch (err) {
    console.error(err)
    editError.value = err?.response?.data?.message || 'Error actualizando usuario'
  } finally {
    savingEdit.value = false
  }
}

onMounted(() => {
  if (!authStore.user && localStorage.getItem('access_token')) {
    authStore.loadUserFromStorage()
  }
  cargarUsuarios()
})
</script>