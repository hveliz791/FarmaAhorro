<template>
  <div class="app-page categorias-page">
    <div class="container py-4">
      <!-- Topbar -->
      <div class="app-topbar categorias-topbar">
        <div>
          <h2 class="app-title mb-1">Categorías</h2>
          <p class="app-subtitle mb-0">
            Administra las categorías de productos.
          </p>
        </div>

        <div class="categorias-topbar-right">
          <div class="categorias-kpi">
            <div class="categorias-kpi-number">
              {{ items.length }}
            </div>
            <div class="categorias-kpi-label">Total</div>
          </div>

          <div class="categorias-kpi">
            <div class="categorias-kpi-number text-success">
              {{ items.filter(c => c.activo).length }}
            </div>
            <div class="categorias-kpi-label">Activas</div>
          </div>

          <div class="categorias-kpi">
            <div class="categorias-kpi-number text-secondary">
              {{ items.filter(c => !c.activo).length }}
            </div>
            <div class="categorias-kpi-label">Inactivas</div>
          </div>

          <button class="btn btn-primary px-3" @click="openCreate">
            + Nueva
          </button>
        </div>
      </div>

      <!-- Card principal -->
      <div class="app-card">
        <div class="app-card-body">
          <!-- Filtros -->
          <div class="categorias-filtros mb-4">
            <div class="row g-3 align-items-end">
              <div class="col-lg-6 col-md-6">
                <label class="form-label">Buscar</label>
                <input
                  v-model.trim="search"
                  class="form-control"
                  placeholder="Buscar por nombre…"
                />
              </div>

              <div class="col-lg-3 col-md-6">
                <label class="form-label">Mostrar</label>
                <select v-model="onlyActive" class="form-select">
                  <option :value="true">Solo activas</option>
                  <option :value="false">Todas</option>
                </select>
              </div>

              <div class="col-lg-3 col-md-12 d-flex justify-content-md-end">
                <button
                  class="btn btn-outline-secondary w-100 w-md-auto"
                  @click="load"
                  :disabled="loading"
                >
                  {{ loading ? 'Cargando…' : 'Recargar' }}
                </button>
              </div>
            </div>
          </div>

          <div v-if="error" class="alert alert-danger mb-3">
            {{ error }}
          </div>

          <!-- Tabla -->
          <div v-if="!loading && filtered.length > 0" class="table-responsive">
            <table class="table align-middle mb-0 app-table categorias-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th class="d-none d-md-table-cell">Descripción</th>
                  <th>Estado</th>
                  <th class="text-end">Acciones</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="c in filtered" :key="c.id">
                  <td>
                    <div class="fw-semibold text-dark">{{ c.nombre }}</div>
                  </td>

                  <td
                    class="d-none d-md-table-cell text-muted descripcion-col"
                    :title="c.descripcion ?? '—'"
                  >
                    {{ c.descripcion ?? '—' }}
                  </td>

                  <td>
                    <span
                      class="badge"
                      :class="c.activo ? 'text-bg-success' : 'text-bg-secondary'"
                    >
                      {{ c.activo ? 'Activa' : 'Inactiva' }}
                    </span>
                  </td>

                  <td class="text-end">
                    <div class="d-flex justify-content-end gap-2 flex-wrap">
                      <button
                        class="btn btn-sm btn-outline-primary"
                        @click="openEdit(c)"
                      >
                        Editar
                      </button>

                      <button
                        class="btn btn-sm btn-outline-danger"
                        @click="deactivate(c)"
                        :disabled="!c.activo"
                      >
                        Desactivar
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Loading -->
          <div v-else-if="loading" class="app-empty-state">
            <span class="app-empty-icon">⏳</span>
            <div class="app-empty-title">Cargando categorías</div>
            <div class="app-empty-text">
              Estamos obteniendo la información disponible.
            </div>
          </div>

          <!-- Empty -->
          <div v-else class="app-empty-state">
            <span class="app-empty-icon">🗂️</span>
            <div class="app-empty-title">No hay resultados</div>
            <div class="app-empty-text">
              No se encontraron categorías con los filtros actuales.
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Crear/Editar -->
      <div class="modal fade" id="categoriaModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered">
          <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header border-0 pb-0">
              <div>
                <h5 class="modal-title fw-bold mb-1">
                  {{ form.id ? 'Editar categoría' : 'Nueva categoría' }}
                </h5>
                <div class="text-muted small">
                  Completa la información general de la categoría.
                </div>
              </div>

              <button type="button" class="btn-close" @click="closeModal"></button>
            </div>

            <div class="modal-body pt-3">
              <div v-if="formError" class="alert alert-danger">
                {{ formError }}
              </div>

              <form @submit.prevent="submitCategoria">
                <div class="app-inner-card">
                  <div class="app-inner-card-header">
                    <span class="app-section-title">Información general</span>
                  </div>

                  <div class="app-inner-card-body">
                    <div class="mb-3">
                      <label class="form-label">Nombre</label>
                      <input
                        v-model.trim="form.nombre"
                        class="form-control"
                        maxlength="150"
                        required
                      />
                    </div>

                    <div class="mb-3">
                      <label class="form-label">Descripción</label>
                      <textarea
                        v-model.trim="form.descripcion"
                        class="form-control"
                        rows="3"
                        placeholder="Opcional"
                      ></textarea>
                    </div>

                    <div class="form-check mt-2">
                      <input
                        id="cat-activo"
                        v-model="form.activo"
                        class="form-check-input"
                        type="checkbox"
                      />
                      <label class="form-check-label" for="cat-activo">
                        Categoría activa
                      </label>
                    </div>
                  </div>
                </div>

                <div class="d-flex justify-content-end gap-2 mt-4">
                  <button
                    type="button"
                    class="btn btn-outline-secondary"
                    @click="closeModal"
                    :disabled="saving"
                  >
                    Cancelar
                  </button>

                  <button
                    type="submit"
                    class="btn btn-primary px-4"
                    :disabled="saving || !form.nombre"
                  >
                    {{ saving ? 'Guardando…' : 'Guardar' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal confirmación desactivar -->
    <Teleport to="body">
  <div
    v-if="confirmDelete.open"
    class="custom-confirm-overlay"
    @click.self="confirmDelete.open = false"
  >
    <div class="custom-confirm-modal">
      <div class="custom-confirm-header">
        <div>
          <div class="fw-bold">Desactivar categoría</div>
          <div class="text-muted small">
            Esta acción ocultará la categoría activa.
          </div>
        </div>

        <button
          type="button"
          class="btn-close"
          @click="confirmDelete.open = false"
        ></button>
      </div>

      <div class="custom-confirm-body">
        <p class="mb-0">
          ¿Deseas desactivar la categoría
          <strong>"{{ confirmDelete.nombre }}"</strong>?
        </p>
      </div>

      <div class="custom-confirm-footer">
        <button
          class="btn btn-outline-secondary"
          @click="confirmDelete.open = false"
          :disabled="confirmDelete.loading"
        >
          Cancelar
        </button>

        <button
          class="btn btn-danger"
          @click="confirmDeactivate"
          :disabled="confirmDelete.loading"
        >
          {{ confirmDelete.loading ? 'Desactivando…' : 'Desactivar' }}
        </button>
      </div>
    </div>
  </div>
</Teleport>

      <!-- Toast -->
      <div
        v-if="toast.show"
        class="categorias-toast"
        :class="toast.type === 'error' ? 'is-error' : 'is-success'"
      >
        {{ toast.message }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import apiClient from '../../api/client'

type Categoria = {
  id: number
  nombre: string
  descripcion: string | null
  activo: boolean
}

const items = ref<Categoria[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const search = ref('')
const onlyActive = ref(true)

const saving = ref(false)
const formError = ref<string | null>(null)

const form = reactive<{
  id: number | null
  nombre: string
  descripcion: string
  activo: boolean
}>({
  id: null,
  nombre: '',
  descripcion: '',
  activo: true,
})

const confirmDelete = reactive<{
  open: boolean
  id: number | null
  nombre: string
  loading: boolean
}>({
  open: false,
  id: null,
  nombre: '',
  loading: false,
})

const toast = reactive<{
  show: boolean
  message: string
  type: 'success' | 'error'
}>({
  show: false,
  message: '',
  type: 'success',
})

let bsModal: any = null
let toastTimer: number | null = null

const filtered = computed(() => {
  const q = search.value.toLowerCase()

  return items.value
    .filter((c) => (onlyActive.value ? c.activo : true))
    .filter((c) => c.nombre.toLowerCase().includes(q))
    .sort((a, b) => a.nombre.localeCompare(b.nombre))
})

function showToast(message: string, type: 'success' | 'error' = 'success') {
  toast.show = true
  toast.message = message
  toast.type = type

  if (toastTimer) {
    window.clearTimeout(toastTimer)
  }

  toastTimer = window.setTimeout(() => {
    toast.show = false
  }, 2600)
}

async function load() {
  try {
    error.value = null
    loading.value = true
    const { data } = await apiClient.get<Categoria[]>('/categorias')
    items.value = data
  } catch (e: any) {
    error.value =
      e?.response?.data?.message ?? e?.message ?? 'Error cargando categorías'
  } finally {
    loading.value = false
  }
}

async function ensureModal() {
  if (bsModal) return
  const { Modal } = await import('bootstrap')
  const el = document.getElementById('categoriaModal')
  if (el) bsModal = new Modal(el, { backdrop: 'static' })
}

async function openCreate() {
  form.id = null
  form.nombre = ''
  form.descripcion = ''
  form.activo = true
  formError.value = null

  await ensureModal()
  bsModal?.show()
}

async function openEdit(c: Categoria) {
  form.id = c.id
  form.nombre = c.nombre
  form.descripcion = c.descripcion ?? ''
  form.activo = c.activo
  formError.value = null

  await ensureModal()
  bsModal?.show()
}

function closeModal() {
  bsModal?.hide()
}

async function submitCategoria() {
  try {
    saving.value = true
    formError.value = null

    const payload = {
      nombre: form.nombre,
      descripcion: form.descripcion || undefined,
      activo: form.activo,
    }

    if (form.id) {
      await apiClient.put(`/categorias/${form.id}`, payload)
      showToast('Categoría actualizada correctamente')
    } else {
      await apiClient.post('/categorias', payload)
      showToast('Categoría creada correctamente')
    }

    closeModal()
    await load()
  } catch (e: any) {
    formError.value =
      e?.response?.data?.message ?? e?.message ?? 'No se pudo guardar'
  } finally {
    saving.value = false
  }
}

function deactivate(c: Categoria) {
  confirmDelete.open = true
  confirmDelete.id = c.id
  confirmDelete.nombre = c.nombre
  confirmDelete.loading = false
}

async function confirmDeactivate() {
  if (!confirmDelete.id) return

  try {
    confirmDelete.loading = true
    await apiClient.delete(`/categorias/${confirmDelete.id}`)
    confirmDelete.open = false
    showToast('Categoría desactivada correctamente')
    await load()
  } catch (e: any) {
    showToast(
      e?.response?.data?.message ?? 'No se pudo desactivar',
      'error'
    )
  } finally {
    confirmDelete.loading = false
  }
}

onMounted(load)
</script>

<style scoped>
.categorias-topbar-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.categorias-kpi {
  text-align: center;
  min-width: 62px;
}

.categorias-kpi-number {
  font-size: 20px;
  font-weight: 800;
  line-height: 1;
  color: var(--app-text);
}

.categorias-kpi-label {
  font-size: 11px;
  color: var(--app-text-soft);
  margin-top: 4px;
}

.categorias-filtros {
  padding: 14px;
  border: 1px solid var(--app-border);
  border-radius: 14px;
  background: linear-gradient(180deg, #ffffff, #f8fafc);
}

.categorias-table thead th {
  background: #f8fafc;
  border-bottom: 1px solid var(--app-border);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.categorias-table tbody tr {
  transition: background 0.18s ease;
}

.categorias-table tbody tr:hover {
  background: rgba(148, 163, 184, 0.08);
}

.descripcion-col {
  max-width: 320px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.categorias-page .modal-content .form-label {
  font-weight: 600;
  color: #334155;
  margin-bottom: 6px;
}

.categorias-page .modal-content .form-control,
.categorias-page .modal-content textarea {
  min-height: 42px;
}

.categorias-page .modal-content textarea.form-control {
  min-height: auto;
}

.categorias-toast {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 99999;
  padding: 12px 16px;
  border-radius: 12px;
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.18);
  animation: fadeInUp 0.2s ease;
}

.categorias-toast.is-success {
  background: #16a34a;
}

.categorias-toast.is-error {
  background: #dc2626;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .categorias-topbar {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .categorias-topbar-right {
    width: 100%;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
  }

  .categorias-kpi {
    min-width: 58px;
  }

  .categorias-kpi-number {
    font-size: 18px;
  }

  .descripcion-col {
    max-width: 180px;
  }

  .categorias-toast {
    left: 12px;
    right: 12px;
    bottom: 12px;
    text-align: center;
  }
}

.custom-confirm-overlay{
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 999999;
  padding: 16px;
}

.custom-confirm-modal{
  width: 100%;
  max-width: 420px;
  background: #ffffff;
  border-radius: 18px;
  border: 1px solid rgba(148,163,184,.18);
  box-shadow: 0 24px 60px rgba(15,23,42,.22);
  overflow: hidden;
}

.custom-confirm-header,
.custom-confirm-footer{
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.custom-confirm-header{
  border-bottom: 1px solid rgba(148,163,184,.18);
}

.custom-confirm-footer{
  border-top: 1px solid rgba(148,163,184,.18);
}

.custom-confirm-body{
  padding: 16px;
}

@media (max-width: 576px){
  .custom-confirm-modal{
    max-width: 100%;
  }

  .custom-confirm-footer{
    flex-direction: column-reverse;
    align-items: stretch;
  }

  .custom-confirm-footer .btn{
    width: 100%;
  }
}
</style>