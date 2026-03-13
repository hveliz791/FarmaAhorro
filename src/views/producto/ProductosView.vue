<template>
  <div class="app-page productos-page">
    <div class="container py-4">
      <!-- Topbar -->
      <div class="app-topbar productos-topbar">
  <div>
    <h2 class="app-title mb-1">Productos</h2>
    <p class="app-subtitle mb-0">
      Crea productos, edítalos y asígnales una categoría.
    </p>
  </div>

  <div class="productos-topbar-right">

    <div class="productos-kpi">
      <div class="productos-kpi-number">
        {{ productos.length }}
      </div>
      <div class="productos-kpi-label">
        Total
      </div>
    </div>

    <div class="productos-kpi">
      <div class="productos-kpi-number text-success">
        {{ productos.filter(p => p.activo).length }}
      </div>
      <div class="productos-kpi-label">
        Activos
      </div>
    </div>

    <div class="productos-kpi">
      <div class="productos-kpi-number text-warning">
        {{ productos.filter(p => !p.categoria).length }}
      </div>
      <div class="productos-kpi-label">
        Sin categoría
      </div>
    </div>

    <button class="btn btn-primary px-3" @click="openCreate">
      + Nuevo
    </button>

  </div>
</div>

      <!-- Card principal -->
      <div class="app-card">
        <div class="app-card-body">
          <!-- Filtros -->
          <div class="productos-filtros mb-4">
            <div class="row g-3 align-items-end">
              <div class="col-lg-5 col-md-6">
                <label class="form-label">Buscar</label>
                <input
                  v-model.trim="search"
                  class="form-control"
                  placeholder="Buscar por nombre o código…"
                />
              </div>

              <div class="col-lg-4 col-md-6">
                <label class="form-label">Categoría</label>
                <select v-model="categoriaFilter" class="form-select">
                  <option value="">Todas las categorías</option>
                  <option value="__none__">Sin categoría</option>
                  <option
                    v-for="c in categoriasActivas"
                    :key="c.id"
                    :value="String(c.id)"
                  >
                    {{ c.nombre }}
                  </option>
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

          <div v-if="error" class="alert alert-danger mb-3">{{ error }}</div>

          <!-- Tabla -->
          <div v-if="!loading && filtered.length > 0" class="table-responsive">
            <table class="table align-middle mb-0 app-table productos-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th class="text-end">Compra</th>
                  <th class="text-end">Venta</th>
                  <th>Estado</th>
                  <th class="text-end">Acciones</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="p in filtered" :key="p.id">
                  <td>
                    <div class="fw-semibold text-dark">{{ p.nombre }}</div>
                    <div class="text-muted small">
                      Código: {{ p.codigo ?? '—' }}
                    </div>
                  </td>

                  <td>
                    <span
                      v-if="p.categoria"
                      class="badge productos-badge-light"
                    >
                      {{ p.categoria.nombre }}
                    </span>
                    <span v-else class="text-muted">Sin categoría</span>
                  </td>

                  <td class="text-end fw-semibold">Q {{ money(p.precioCompra) }}</td>
                  <td class="text-end fw-semibold text-success">
                    Q {{ money(p.precioVenta) }}
                  </td>

                  <td>
                    <span
                      class="badge"
                      :class="p.activo ? 'text-bg-success' : 'text-bg-secondary'"
                    >
                      {{ p.activo ? 'Activo' : 'Inactivo' }}
                    </span>
                  </td>

                  <td class="text-end">
                    <div class="d-flex justify-content-end gap-2 flex-wrap">
                      <button
                        class="btn btn-sm btn-outline-primary"
                        @click="openEdit(p)"
                      >
                        Editar
                      </button>
                      <button
                        class="btn btn-sm btn-outline-danger"
                        @click="deactivate(p)"
                        :disabled="!p.activo"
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
            <div class="app-empty-title">Cargando productos</div>
            <div class="app-empty-text">
              Estamos obteniendo la información más reciente.
            </div>
          </div>

          <!-- Empty -->
          <div v-else class="app-empty-state">
            <span class="app-empty-icon">📦</span>
            <div class="app-empty-title">No hay resultados</div>
            <div class="app-empty-text">
              No se encontraron productos con los filtros actuales.
            </div>
          </div>
        </div>
      </div>

      <!-- Modal -->
      <div class="modal fade" id="productoModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-xl modal-dialog-centered">
          <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header border-0 pb-0">
              <div>
                <h5 class="modal-title fw-bold mb-1">
                  {{ form.id ? 'Editar producto' : 'Nuevo producto' }}
                </h5>
                <div class="text-muted small">
                  Completa la información general, categoría y precios.
                </div>
              </div>
              <button type="button" class="btn-close" @click="closeModal"></button>
            </div>

            <div class="modal-body pt-3">
              <div v-if="formError" class="alert alert-danger">{{ formError }}</div>

              <form class="row g-4" @submit.prevent="submitProducto">
                <div class="col-12">
                  <div class="app-inner-card">
                    <div class="app-inner-card-header">
                      <span class="app-section-title">Información general</span>
                    </div>
                    <div class="app-inner-card-body">
                      <div class="row g-3">
                        <div class="col-md-6">
                          <label class="form-label">Nombre</label>
                          <input
                            v-model.trim="form.nombre"
                            class="form-control"
                            maxlength="150"
                            required
                          />
                        </div>

                        <div class="col-md-3">
                          <label class="form-label">Código</label>
                          <input
                            v-model.trim="form.codigo"
                            class="form-control"
                            maxlength="100"
                            placeholder="Opcional"
                          />
                        </div>

                        <div class="col-md-3">
                          <label class="form-label">Categoría</label>
                          <select v-model.number="form.categoriaId" class="form-select">
                            <option :value="undefined">Sin categoría</option>
                            <option
                              v-for="c in categoriasActivas"
                              :key="c.id"
                              :value="c.id"
                            >
                              {{ c.nombre }}
                            </option>
                          </select>
                        </div>

                        <div class="col-12">
                          <label class="form-label">Descripción</label>
                          <textarea
                            v-model.trim="form.descripcion"
                            class="form-control"
                            rows="3"
                            placeholder="Opcional"
                          ></textarea>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="col-12">
                  <div class="app-inner-card">
                    <div class="app-inner-card-header">
                      <span class="app-section-title">Precios y estado</span>
                    </div>
                    <div class="app-inner-card-body">
                      <div class="row g-3 align-items-end">
                        <div class="col-md-3">
                          <label class="form-label">Precio compra</label>
                          <input
                            v-model.number="form.precioCompra"
                            type="number"
                            step="0.01"
                            min="0"
                            class="form-control"
                            required
                          />
                        </div>

                        <div class="col-md-3">
                          <label class="form-label">Precio venta</label>
                          <input
                            v-model.number="form.precioVenta"
                            type="number"
                            step="0.01"
                            min="0"
                            class="form-control"
                            required
                          />
                        </div>

                        <div class="col-md-3">
                          <div class="form-check mt-4">
                            <input
                              id="prod-activo"
                              v-model="form.activo"
                              class="form-check-input"
                              type="checkbox"
                            />
                            <label class="form-check-label" for="prod-activo">
                              Producto activo
                            </label>
                          </div>
                        </div>

                        <div class="col-md-3 d-flex justify-content-md-end">
                          <button
                            type="button"
                            class="btn btn-outline-secondary w-100"
                            @click="clearCategoria"
                            :disabled="saving"
                          >
                            Quitar categoría
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="col-12 d-flex justify-content-end gap-2 pt-2">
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

type Producto = {
  id: number
  nombre: string
  descripcion: string | null
  codigo: string | null
  precioCompra: number
  precioVenta: number
  activo: boolean
  categoria: Categoria | null
}

const productos = ref<Producto[]>([])
const categorias = ref<Categoria[]>([])

const loading = ref(false)
const error = ref<string | null>(null)

const search = ref('')
const categoriaFilter = ref('')

const saving = ref(false)
const formError = ref<string | null>(null)

const form = reactive<{
  id: number | null
  nombre: string
  descripcion: string
  codigo: string
  precioCompra: number
  precioVenta: number
  categoriaId: number | undefined | null
  activo: boolean
}>({
  id: null,
  nombre: '',
  descripcion: '',
  codigo: '',
  precioCompra: 0,
  precioVenta: 0,
  categoriaId: undefined,
  activo: true,
})

let bsModal: any = null

const categoriasActivas = computed(() => categorias.value.filter((c) => c.activo))

const filtered = computed(() => {
  const q = search.value.toLowerCase()

  return productos.value
    .filter((p) => {
      if (!q) return true
      return (
        p.nombre.toLowerCase().includes(q) ||
        (p.codigo ?? '').toLowerCase().includes(q)
      )
    })
    .filter((p) => {
      if (!categoriaFilter.value) return true
      if (categoriaFilter.value === '__none__') return !p.categoria
      return String(p.categoria?.id ?? '') === categoriaFilter.value
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre))
})

function money(value: number) {
  return Number(value).toFixed(2)
}

async function load() {
  try {
    error.value = null
    loading.value = true

    const [catsRes, prodsRes] = await Promise.all([
      apiClient.get<Categoria[]>('/categorias'),
      apiClient.get<Producto[]>('/productos/admin/list'),
    ])

    categorias.value = catsRes.data
    productos.value = prodsRes.data
  } catch (e: any) {
    error.value =
      e?.response?.data?.message ?? e?.message ?? 'Error cargando datos'
  } finally {
    loading.value = false
  }
}

async function ensureModal() {
  if (bsModal) return
  const { Modal } = await import('bootstrap')
  const el = document.getElementById('productoModal')
  if (el) bsModal = new Modal(el, { backdrop: 'static' })
}

async function openCreate() {
  form.id = null
  form.nombre = ''
  form.descripcion = ''
  form.codigo = ''
  form.precioCompra = 0
  form.precioVenta = 0
  form.categoriaId = undefined
  form.activo = true
  formError.value = null

  await ensureModal()
  bsModal?.show()
}

async function openEdit(p: Producto) {
  form.id = p.id
  form.nombre = p.nombre
  form.descripcion = p.descripcion ?? ''
  form.codigo = p.codigo ?? ''
  form.precioCompra = Number(p.precioCompra)
  form.precioVenta = Number(p.precioVenta)
  form.categoriaId = p.categoria?.id ?? undefined
  form.activo = p.activo
  formError.value = null

  await ensureModal()
  bsModal?.show()
}

function closeModal() {
  bsModal?.hide()
}

function clearCategoria() {
  form.categoriaId = null
}

async function submitProducto() {
  if (form.precioCompra <= 0 || form.precioVenta <= 0) {
    formError.value = 'Los precios deben ser mayores a 0.'
    return
  }

  try {
    saving.value = true
    formError.value = null

    const payload: any = {
      nombre: form.nombre,
      descripcion: form.descripcion || undefined,
      codigo: form.codigo || undefined,
      precioCompra: Number(form.precioCompra),
      precioVenta: Number(form.precioVenta),
      activo: form.activo,
    }

    if (form.categoriaId !== undefined) payload.categoriaId = form.categoriaId

    if (form.id) {
      await apiClient.put(`/productos/${form.id}`, payload)
    } else {
      if (payload.categoriaId === null) delete payload.categoriaId
      await apiClient.post('/productos', payload)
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

async function deactivate(p: Producto) {
  const ok = confirm(`¿Desactivar el producto "${p.nombre}"?`)
  if (!ok) return

  try {
    await apiClient.delete(`/productos/${p.id}`)
    await load()
  } catch (e: any) {
    alert(e?.response?.data?.message ?? 'No se pudo desactivar')
  }
}

onMounted(load)
</script>

<style scoped>
.productos-page .productos-stat{
  font-size: 28px;
  font-weight: 800;
  color: var(--app-text);
  line-height: 1;
}

.productos-filtros{
  padding: 14px;
  border: 1px solid var(--app-border);
  border-radius: 14px;
  background: linear-gradient(180deg, #ffffff, #f8fafc);
}

.productos-table thead th{
  background: #f8fafc;
  border-bottom: 1px solid var(--app-border);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: .03em;
}

.productos-table tbody tr{
  transition: background .18s ease;
}

.productos-table tbody tr:hover{
  background: rgba(148, 163, 184, .08);
}

.productos-badge-light{
  background: #f8fafc;
  color: #334155;
  border: 1px solid rgba(148,163,184,.22);
  font-weight: 600;
  padding: 6px 10px;
}

.modal-content .form-label{
  font-weight: 600;
  color: #334155;
  margin-bottom: 6px;
}

.modal-content .form-control,
.modal-content .form-select,
.modal-content textarea{
  min-height: 42px;
}

.modal-content textarea.form-control{
  min-height: auto;
}

@media (max-width: 768px){
  .productos-page .productos-stat{
    font-size: 24px;
  }

  .productos-filtros{
    padding: 12px;
  }
}

.productos-topbar-right{
  display:flex;
  align-items:center;
  gap:16px;
}

.productos-kpi{
  text-align:center;
  min-width:60px;
}

.productos-kpi-number{
  font-size:20px;
  font-weight:800;
  line-height:1;
  color:var(--app-text);
}

.productos-kpi-label{
  font-size:11px;
  color:var(--app-text-soft);
}

@media (max-width:768px){

  .productos-topbar{
    flex-direction:column;
    align-items:flex-start;
    gap:12px;
  }

  .productos-topbar-right{
    width:100%;
    justify-content:space-between;
  }

}
</style>