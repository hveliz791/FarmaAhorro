<template>
  <div class="compras-root">
    <div class="container-fluid py-2">
      <div class="compras-shell">
        <div v-if="error" class="alert alert-danger py-2 small mb-2">
          {{ error }}
        </div>

        <div v-if="mensaje" class="alert alert-success py-2 small mb-2">
          {{ mensaje }}
        </div>

        <div class="compras-topbar">
          <div>
            <h2 class="compras-title mb-1">Compras</h2>
            
          </div>

          <div class="compras-topbar-actions">
            <button
              v-if="esSuperAdmin"
              class="btn btn-outline-dark btn-sm"
              @click="abrirModalSucursal"
            >
              <i class="bi bi-building me-1"></i>
              {{ sucursalLabel }}
            </button>

            <button class="btn btn-outline-primary btn-sm" @click="volverPos">
              <i class="bi bi-bag-plus me-1"></i>
              Ir al POS
            </button>
          </div>
        </div>

        <div class="compras-card">
          <div class="compras-card-header">
            <div>
              <div class="section-title mb-0">Listado de compras</div>
            </div>

            <div class="filters-bar">
              <div class="filter-group">
                <label class="form-label small mb-1">Fecha</label>
                <div class="d-flex gap-2">
                  <input
                    type="date"
                    v-model="selectedDate"
                    class="form-control form-control-sm"
                    :disabled="loading"
                  />
                  <button
                    class="btn btn-outline-secondary btn-sm"
                    type="button"
                    @click="setHoy"
                    :disabled="loading"
                  >
                    Hoy
                  </button>
                </div>
              </div>

              <div class="filter-group filter-group-button">
                <button
                  class="btn btn-primary btn-sm"
                  type="button"
                  @click="cargarCompras"
                  :disabled="loading || !puedeOperar"
                >
                  {{ loading ? 'Cargando...' : 'Recargar' }}
                </button>
              </div>
            </div>
          </div>

          <div class="compras-card-body">
            <div v-if="esSuperAdmin && !puedeOperar" class="alert alert-warning py-2 small">
              Selecciona una sucursal para cargar compras.
            </div>

            <div v-if="loading" class="text-muted small py-3">
              Cargando compras...
            </div>

            <div
              v-if="!loading && puedeOperar && filteredCompras.length === 0 && !error"
              class="empty-state"
            >
              <i class="bi bi-box-seam empty-state-icon"></i>
              <div class="empty-state-title">No hay compras</div>
              <div class="empty-state-text">
                No existen compras para la fecha seleccionada.
              </div>
            </div>

            <div class="table-responsive" v-if="puedeOperar && filteredCompras.length > 0">
              <table class="table compras-table align-middle">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Fecha</th>
                    <th>Proveedor</th>
                    <th>Sucursal</th>
                    <th class="text-end">Total</th>
                    <th>Estado</th>
                    <th class="text-center">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  <tr v-for="compra in filteredCompras" :key="compra.id">
                    <td>#{{ compra.id }}</td>
                    <td>{{ formatearFecha(compra.fecha) }}</td>
                    <td>{{ compra.proveedor?.nombre || '-' }}</td>
                    <td>{{ compra.sucursal?.nombre || ('ID ' + compra.sucursal?.id) }}</td>
                    <td class="text-end fw-semibold">
                      Q {{ Number(compra.total || 0).toFixed(2) }}
                    </td>
                    <td>
                      <span class="badge" :class="compra.anulada ? 'bg-danger' : 'bg-success'">
                        {{ compra.anulada ? 'ANULADA' : 'VIGENTE' }}
                      </span>
                    </td>
                    <td class="text-center">
                      <div class="d-flex justify-content-center gap-2 flex-wrap">
                        <button
                          class="btn btn-outline-primary btn-xs"
                          type="button"
                          @click="verDetalles(compra)"
                        >
                          Ver detalles
                        </button>

                        <button
                          v-if="!compra.anulada"
                          class="btn btn-outline-danger btn-xs"
                          type="button"
                          :disabled="anulandoId === compra.id"
                          @click="anularCompra(compra)"
                        >
                          <span v-if="anulandoId === compra.id">Anulando...</span>
                          <span v-else>Anular</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL SUCURSAL -->
    <div
      v-if="mostrarModalSucursal"
      class="modal-overlay"
      @click.self="cerrarModalSucursal"
    >
      <div class="modal-box modal-box-lg">
        <div class="modal-box-header">
          <div>
            <h5 class="mb-0">Seleccionar sucursal</h5>
            <div class="small text-muted">
              Elige la sucursal con la que deseas consultar compras.
            </div>
          </div>

          <button type="button" class="btn-close" @click="cerrarModalSucursal"></button>
        </div>

        <div class="modal-box-body">
          <div v-if="sucursales.length === 0" class="empty-state">
            <i class="bi bi-building empty-state-icon"></i>
            <div class="empty-state-title">No hay sucursales disponibles</div>
            <div class="empty-state-text">
              Verifica que existan sucursales registradas.
            </div>
          </div>

          <div v-else class="row g-3">
            <div class="col-12 col-md-6" v-for="s in sucursales" :key="s.id">
              <button
                type="button"
                class="branch-card"
                :class="{ active: Number(sucursalIdTemporal) === Number(s.id) }"
                @click="sucursalIdTemporal = Number(s.id)"
              >
                <div class="branch-card__top">
                  <div class="branch-card__icon">
                    <i class="bi bi-shop"></i>
                  </div>

                  <div class="branch-card__check" v-if="Number(sucursalIdTemporal) === Number(s.id)">
                    <i class="bi bi-check-circle-fill"></i>
                  </div>
                </div>

                <div class="branch-card__name">
                  {{ s.nombre }}
                </div>

                <div class="branch-card__meta">
                  ID {{ s.id }}
                </div>

                <div v-if="s.direccion" class="branch-card__info">
                  {{ s.direccion }}
                </div>

                <div v-if="s.telefono" class="branch-card__info">
                  Tel: {{ s.telefono }}
                </div>
              </button>
            </div>
          </div>

          <div v-if="!sucursalIdTemporal" class="small text-muted mt-3">
            Debes seleccionar una sucursal para cargar compras.
          </div>
        </div>

        <div class="modal-box-footer">
          <button type="button" class="btn btn-secondary btn-sm" @click="cerrarModalSucursal">
            Cancelar
          </button>
          <button type="button" class="btn btn-primary btn-sm" @click="confirmarSucursal">
            Usar sucursal
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL DETALLES -->
    <div v-if="compraSeleccionada" class="modal-overlay" @click.self="cerrarModal">
      <div class="modal-box modal-box-xl">
        <div class="modal-box-header">
          <div>
            <h5 class="mb-0">Detalles de compra #{{ compraSeleccionada.id }}</h5>
            <div class="small text-muted">
              Información general y productos comprados.
            </div>
          </div>

          <button type="button" class="btn-close" @click="cerrarModal"></button>
        </div>

        <div class="modal-box-body">
          <div class="detail-grid mb-3">
            <div class="detail-card">
              <div class="detail-card-title">Proveedor</div>
              <p class="mb-1">
                <strong>Nombre:</strong>
                {{ compraSeleccionada.proveedor?.nombre || '-' }}
              </p>
            </div>

            <div class="detail-card">
              <div class="detail-card-title">Compra</div>
              <p class="mb-1">
                <strong>Fecha:</strong>
                {{ formatearFecha(compraSeleccionada.fecha) }}
              </p>
              <p class="mb-1">
                <strong>Sucursal:</strong>
                {{ compraSeleccionada.sucursal?.nombre || ('ID ' + compraSeleccionada.sucursal?.id) }}
              </p>
              <p class="mb-0">
                <strong>Estado:</strong>
                <span class="badge ms-1" :class="compraSeleccionada.anulada ? 'bg-danger' : 'bg-success'">
                  {{ compraSeleccionada.anulada ? 'ANULADA' : 'VIGENTE' }}
                </span>
              </p>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table compras-table align-middle">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th class="text-end">Cantidad</th>
                  <th class="text-end">Precio</th>
                  <th class="text-end">Subtotal</th>
                </tr>
              </thead>

              <tbody>
                <tr v-for="det in compraSeleccionada.detalles || []" :key="det.id">
                  <td>{{ det.producto?.nombre || ('ID ' + det.producto?.id) }}</td>
                  <td class="text-end">{{ det.cantidad }}</td>
                  <td class="text-end">Q {{ Number(det.precio || 0).toFixed(2) }}</td>
                  <td class="text-end fw-semibold">Q {{ calcularSubtotal(det) }}</td>
                </tr>
              </tbody>

              <tfoot>
                <tr>
                  <th colspan="3" class="text-end">Total compra:</th>
                  <th class="text-end">
                    Q {{ Number(compraSeleccionada.total || 0).toFixed(2) }}
                  </th>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        <div class="modal-box-footer">
          <button type="button" class="btn btn-secondary btn-sm" @click="cerrarModal">
            Cerrar
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import apiClient from '../../api/client';
import { useAuthStore } from '../../stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const compras = ref([]);
const loading = ref(false);
const error = ref('');
const mensaje = ref('');
const compraSeleccionada = ref(null);
const anulandoId = ref(null);

// sucursales
const sucursales = ref([]);
const sucursalIdSeleccionada = ref(null);
const mostrarModalSucursal = ref(false);
const sucursalIdTemporal = ref(null);

const esSuperAdmin = computed(() =>
  ['SUPER_ADMIN', 'SYSTEM_OWNER'].includes(authStore.user?.rol),
);

const sucursalIdToken = computed(() => authStore.user?.sucursalId ?? null);

const sucursalIdOperativa = computed(() => {
  if (esSuperAdmin.value) {
    if (sucursalIdSeleccionada.value) return Number(sucursalIdSeleccionada.value);
    if (sucursalIdToken.value) return Number(sucursalIdToken.value);
    return null;
  }
  return sucursalIdToken.value ? Number(sucursalIdToken.value) : null;
});

const puedeOperar = computed(() => !!sucursalIdOperativa.value);

const sucursalSeleccionadaObj = computed(() => {
  return sucursales.value.find((s) => Number(s.id) === Number(sucursalIdSeleccionada.value)) || null;
});

const sucursalLabel = computed(() => {
  if (!esSuperAdmin.value) return '';
  if (!sucursalIdSeleccionada.value) return 'Sucursal';
  return sucursalSeleccionadaObj.value?.nombre || `Sucursal ${sucursalIdSeleccionada.value}`;
});

// fecha seleccionada
const selectedDate = ref(getHoyString());

function getHoyString() {
  const hoy = new Date();
  const year = hoy.getFullYear();
  const month = String(hoy.getMonth() + 1).padStart(2, '0');
  const day = String(hoy.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const setHoy = () => (selectedDate.value = getHoyString());

const formatearFecha = (isoString) => {
  if (!isoString) return '-';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleString();
};

function esMismaFecha(isoString, yyyyMMdd) {
  if (!isoString || !yyyyMMdd) return false;
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return false;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}` === yyyyMMdd;
}

const filteredCompras = computed(() => {
  if (!puedeOperar.value) return [];
  return compras.value.filter((c) => esMismaFecha(c?.fecha, selectedDate.value));
});

const handleAuthError = (err) => {
  const status = err?.response?.status;
  if (status === 401 || status === 403) {
    authStore.logout();
    router.push('/login');
    return true;
  }
  return false;
};

const cargarSucursales = async () => {
  try {
    const resp = await apiClient.get('/sucursales');
    sucursales.value = Array.isArray(resp.data) ? resp.data : resp.data?.data ?? [];
  } catch (err) {
    if (handleAuthError(err)) return;
    console.error(err);
    error.value = 'No se pudieron cargar sucursales.';
  }
};

const cargarCompras = async () => {
  if (!puedeOperar.value) {
    compras.value = [];
    return;
  }

  loading.value = true;
  error.value = '';
  mensaje.value = '';

  try {
    const resp = await apiClient.get('/compras', {
      params: { sucursalId: sucursalIdOperativa.value },
    });
    compras.value = resp.data;
  } catch (err) {
    console.error(err);
    if (handleAuthError(err)) return;

    error.value =
      err?.response?.data?.message ||
      'Error al cargar las compras. Verifica si tienes permisos.';
  } finally {
    loading.value = false;
  }
};

const abrirModalSucursal = async () => {
  if (!esSuperAdmin.value) return;
  if (sucursales.value.length === 0) {
    await cargarSucursales();
  }
  sucursalIdTemporal.value = sucursalIdSeleccionada.value ?? null;
  mostrarModalSucursal.value = true;
};

const cerrarModalSucursal = () => {
  mostrarModalSucursal.value = false;
  sucursalIdTemporal.value = null;
};

const confirmarSucursal = async () => {
  if (!sucursalIdTemporal.value) {
    error.value = 'Debes seleccionar una sucursal para operar.';
    return;
  }

  sucursalIdSeleccionada.value = Number(sucursalIdTemporal.value);
  cerrarModalSucursal();
  await cargarCompras();
};

const volverPos = () => {
  router.push({ name: 'posCompras' });
};

const verDetalles = (compra) => {
  compraSeleccionada.value = compra;
};

const cerrarModal = () => {
  compraSeleccionada.value = null;
};

const calcularSubtotal = (det) => {
  const cantidad = Number(det.cantidad || 0);
  const precio = Number(det.precio || 0);
  return (cantidad * precio).toFixed(2);
};

const anularCompra = async (compra) => {
  if (!compra?.id) return;

  const ok = window.confirm(
    `¿Seguro que deseas anular la compra #${compra.id}? Esto revertirá el inventario en la sucursal.`,
  );
  if (!ok) return;

  anulandoId.value = compra.id;
  error.value = '';
  mensaje.value = '';

  try {
    await apiClient.put(`/compras/${compra.id}/anular`);
    mensaje.value = `La compra #${compra.id} fue anulada correctamente.`;
    await cargarCompras();
  } catch (err) {
    console.error(err);
    if (handleAuthError(err)) return;

    error.value =
      err?.response?.data?.message ||
      'Error al anular la compra. Verifica permisos o inventario.';
  } finally {
    anulandoId.value = null;
  }
};

watch(sucursalIdSeleccionada, async () => {
  compraSeleccionada.value = null;
  await cargarCompras();
});

onMounted(async () => {
  if (!authStore.user && localStorage.getItem('access_token')) {
    await authStore.loadUserFromStorage();
  }

  if (!authStore.user) {
    authStore.logout();
    router.push('/login');
    return;
  }

  if (esSuperAdmin.value && !sucursalIdToken.value) {
    await cargarSucursales();
    compras.value = [];
    if (sucursales.value.length > 0) {
      mostrarModalSucursal.value = true;
    }
    return;
  }

  if (!sucursalIdToken.value && !esSuperAdmin.value) {
    authStore.logout();
    router.push('/login');
    return;
  }

  if (esSuperAdmin.value) await cargarSucursales();

  await cargarCompras();
});
</script>

<style scoped>
.compras-root {
  min-height: calc(100vh - 72px);
  background: #f8fafc;
}

.compras-shell {
  background: transparent;
}

.compras-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.compras-topbar-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.compras-title {
  font-size: 22px;
  font-weight: 800;
  color: #0f172a;
}

.compras-subtitle {
  color: #64748b;
  font-size: 12px;
}

.compras-info {
  margin-bottom: 12px;
}

.compras-card {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 18px;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
  overflow: hidden;
}

.compras-card-header {
  padding: 14px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 12px;
  flex-wrap: wrap;
}

.compras-card-body {
  padding: 14px;
}

.section-title {
  font-size: 14px;
  font-weight: 800;
  color: #0f172a;
}

.filters-bar {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: end;
}

.filter-group {
  min-width: 180px;
}

.filter-group-button {
  min-width: auto;
}

.compras-table {
  margin-bottom: 0;
}

.compras-table thead th {
  font-size: 12px;
  font-weight: 700;
  color: #475569;
  border-bottom-width: 1px;
  white-space: nowrap;
}

.compras-table tbody td,
.compras-table tfoot th {
  font-size: 13px;
  vertical-align: middle;
}

.empty-state {
  min-height: 240px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #64748b;
  text-align: center;
}

.empty-state-icon {
  font-size: 34px;
  margin-bottom: 8px;
  color: #94a3b8;
}

.empty-state-title {
  font-size: 15px;
  font-weight: 800;
  color: #334155;
}

.empty-state-text {
  font-size: 12px;
  max-width: 280px;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.detail-card {
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 14px;
  background: linear-gradient(180deg, #ffffff, #f8fafc);
  padding: 12px;
  font-size: 13px;
}

.detail-card-title {
  font-size: 13px;
  font-weight: 800;
  color: #0f172a;
  margin-bottom: 8px;
}

.form-control,
.form-select,
.btn,
.input-group-text {
  border-radius: 10px !important;
}

.form-control,
.form-select {
  font-size: 13px;
}

.alert {
  border: none;
  border-radius: 10px;
}

.badge {
  border-radius: 999px;
  padding: 5px 8px;
  font-size: 11px;
}

.btn-xs {
  padding: 0.18rem 0.42rem;
  font-size: 11px;
  line-height: 1.2;
  border-radius: 8px !important;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(4px);
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 18px;
}

.modal-box {
  background: #ffffff;
  border-radius: 18px;
  width: 100%;
  max-width: 460px;
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(148, 163, 184, 0.16);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
  overflow: hidden;
}

.modal-box-lg {
  max-width: 760px;
}

.modal-box-xl {
  max-width: 1100px;
}

.modal-box-header,
.modal-box-footer {
  padding: 12px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.modal-box-header {
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
}

.modal-box-footer {
  border-top: 1px solid rgba(148, 163, 184, 0.16);
}

.modal-box-body {
  padding: 14px;
  overflow: auto;
}

.branch-card {
  width: 100%;
  text-align: left;
  border: 1px solid rgba(148, 163, 184, 0.18);
  background: linear-gradient(180deg, #ffffff, #f8fafc);
  border-radius: 16px;
  padding: 14px;
  transition: 0.18s ease;
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.04);
}

.branch-card:hover {
  transform: translateY(-2px);
  border-color: rgba(37, 99, 235, 0.24);
  box-shadow: 0 12px 20px rgba(15, 23, 42, 0.07);
}

.branch-card.active {
  border-color: rgba(37, 99, 235, 0.45);
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.10);
  background: linear-gradient(180deg, #eff6ff, #f8fafc);
}

.branch-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.branch-card__icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #e0ecff;
  color: #2563eb;
  font-size: 16px;
}

.branch-card__check {
  color: #2563eb;
  font-size: 18px;
}

.branch-card__name {
  font-size: 15px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}

.branch-card__meta {
  font-size: 11px;
  color: #64748b;
  margin-top: 4px;
}

.branch-card__info {
  font-size: 12px;
  color: #334155;
  margin-top: 6px;
  line-height: 1.3;
}

.btn-close {
  box-shadow: none;
}

@media (max-width: 991.98px) {
  .compras-topbar,
  .compras-card-header {
    flex-direction: column;
    align-items: stretch;
  }

  .compras-topbar-actions {
    width: 100%;
  }

  .compras-topbar-actions .btn {
    flex: 1;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }

  .filters-bar {
    width: 100%;
  }

  .filter-group {
    width: 100%;
  }
}

@media (max-width: 576px) {
  .compras-card-body,
  .compras-card-header,
  .modal-box-header,
  .modal-box-footer,
  .modal-box-body {
    padding: 10px;
  }

  .compras-title {
    font-size: 18px;
  }

  .compras-subtitle {
    font-size: 11px;
  }
}
</style>