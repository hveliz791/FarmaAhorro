<template>
  <div class="pos-root">
    <div class="container-fluid py-2 h-100">
      <div class="row h-100">
        <div class="col-12 h-100">
          <div class="pos-shell h-100">
            <div class="row g-3 h-100">
              <div class="col-12 h-100">
                <div class="pos-panel pos-panel-main h-100">
                  <div class="pos-main-body">
                    <div v-if="error" class="alert alert-danger py-2 small mb-2">
                      {{ error }}
                    </div>
                    <div v-if="mensaje" class="alert alert-success py-2 small mb-2">
                      {{ mensaje }}
                    </div>

                    <div class="cart-topbar">
                      <div>
                        <h2 class="cart-title mb-1">POS Compras</h2>
                        <p class="cart-subtitle mb-0">
                          Registra compras, selecciona proveedor y actualiza inventario por sucursal.
                        </p>
                      </div>

                      <div class="topbar-actions">
                        <button
                          v-if="esSuperAdmin"
                          class="btn btn-outline-dark btn-sm"
                          @click="abrirModalSucursal"
                          :disabled="guardando"
                        >
                          <i class="bi bi-building me-1"></i>
                          {{ sucursalLabel }}
                        </button>

                        <button
                          class="btn btn-outline-secondary btn-sm"
                          @click="abrirModalProveedorSelector"
                          :disabled="guardando"
                        >
                          <i class="bi bi-truck me-1"></i>
                          Proveedor
                        </button>

                        <button
                          class="btn btn-primary btn-sm"
                          @click="abrirModalBuscarProductos"
                          :disabled="!puedeOperar || guardando"
                        >
                          <i class="bi bi-search me-1"></i>
                          Buscar productos
                        </button>

                        <button
                          class="btn btn-outline-primary btn-sm"
                          @click="irComprasListado"
                        >
                          <i class="bi bi-card-list me-1"></i>
                          Ver compras
                        </button>
                      </div>
                    </div>

                    <div class="row g-3 flex-grow-1 min-h-0">
                      <!-- RESUMEN IZQUIERDA -->
                      <div class="col-lg-4">
                        <div class="inner-card h-100">
                          <div class="inner-card-header">
                            <div class="section-title mb-0">Resumen</div>
                          </div>

                          <div class="inner-card-body">
                            <div class="client-summary compact">
                              <div class="client-row" v-if="esSuperAdmin">
                                <span class="client-label">Sucursal</span>
                                <span class="client-value">{{ sucursalLabelDetalle }}</span>
                              </div>

                              <div class="client-row">
                                <span class="client-label">Proveedor</span>
                                <span class="client-value">
                                  {{ proveedorSeleccionado ? proveedorSeleccionado.nombre : 'No seleccionado' }}
                                </span>
                              </div>

                              <div class="client-row" v-if="proveedorSeleccionado?.nit">
                                <span class="client-label">NIT</span>
                                <span class="client-value">{{ proveedorSeleccionado.nit }}</span>
                              </div>

                              <div class="client-row" v-if="proveedorSeleccionado?.telefono">
                                <span class="client-label">Teléfono</span>
                                <span class="client-value">{{ proveedorSeleccionado.telefono }}</span>
                              </div>

                              <div class="client-row" v-if="proveedorSeleccionado?.correo">
                                <span class="client-label">Correo</span>
                                <span class="client-value">{{ proveedorSeleccionado.correo }}</span>
                              </div>

                              <div class="client-row" v-if="proveedorSeleccionado?.direccion">
                                <span class="client-label">Dirección</span>
                                <span class="client-value">{{ proveedorSeleccionado.direccion }}</span>
                              </div>

                              <div class="mt-2">
                                <span v-if="proveedorSeleccionado" class="badge bg-success">
                                  Proveedor listo
                                </span>
                                <span v-else class="badge bg-warning text-dark">
                                  Pendiente
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- CARRITO -->
                      <div class="col-lg-8 d-flex flex-column min-h-0">
                        <div class="inner-card h-100 d-flex flex-column min-h-0">
                          <div class="inner-card-header">
                            <div class="section-title mb-0">Carrito de compra</div>
                            <div class="small text-muted">
                              {{ carrito.length }} producto(s)
                            </div>
                          </div>

                          <div class="inner-card-body d-flex flex-column min-h-0">
                            <div class="cart-items flex-grow-1">
                              <div v-if="carrito.length === 0" class="empty-cart">
                                <i class="bi bi-bag-plus empty-cart-icon"></i>
                                <div class="empty-cart-title">No hay productos en la compra</div>
                                <div class="empty-cart-text">
                                  Presiona “Buscar productos” para comenzar.
                                </div>
                              </div>

                              <div
                                v-for="item in carrito"
                                :key="item.producto.id"
                                class="cart-item"
                              >
                                <div class="cart-item__info">
                                  <div class="cart-item__name">
                                    {{ item.producto.nombre }}
                                  </div>

                                  <div class="cart-item__meta" v-if="item.producto.codigo">
                                    Código: {{ item.producto.codigo }}
                                  </div>

                                  <div class="cart-inline-fields mt-2">
                                    <div class="inline-field">
                                      <label>Cant.</label>
                                      <div class="cart-item__actions">
                                        <button
                                          class="btn btn-outline-secondary btn-xs"
                                          @click="cambiarCantidad(item, item.cantidad - 1)"
                                          :disabled="guardando"
                                        >
                                          -
                                        </button>

                                        <button class="btn btn-outline-secondary btn-xs disabled">
                                          {{ item.cantidad }}
                                        </button>

                                        <button
                                          class="btn btn-outline-secondary btn-xs"
                                          @click="cambiarCantidad(item, item.cantidad + 1)"
                                          :disabled="guardando"
                                        >
                                          +
                                        </button>
                                      </div>
                                    </div>

                                    <div class="inline-field inline-field-price">
                                      <label>Precio</label>
                                      <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        class="form-control form-control-sm"
                                        v-model.number="item.precio"
                                        :disabled="guardando"
                                      />
                                    </div>
                                  </div>
                                </div>

                                <div class="cart-item__actions-right">
                                  <div class="cart-item__subtotal">
                                    Q {{ (Number(item.precio || 0) * Number(item.cantidad || 0)).toFixed(2) }}
                                  </div>

                                  <button
                                    class="btn btn-danger btn-xs"
                                    @click="removerDelCarrito(item)"
                                    :disabled="guardando"
                                  >
                                    x
                                  </button>
                                </div>
                              </div>
                            </div>

                            <div class="cart-summary mt-2">
                              <div class="summary-row">
                                <span>Subtotal</span>
                                <span>Q {{ subtotal.toFixed(2) }}</span>
                              </div>

                              <div class="summary-row summary-row--total">
                                <span>Total</span>
                                <span>Q {{ total.toFixed(2) }}</span>
                              </div>

                              <div class="cart-summary-actions">
                                <button
                                  class="btn btn-outline-primary btn-sm"
                                  @click="abrirModalBuscarProductos"
                                  :disabled="!puedeOperar || guardando"
                                >
                                  <i class="bi bi-plus-circle me-1"></i>
                                  Agregar producto
                                </button>

                                <button
                                  class="btn btn-success btn-sm"
                                  @click="confirmarCompra"
                                  :disabled="guardando"
                                >
                                  {{ guardando ? 'Guardando...' : 'Confirmar compra' }}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      <!-- /CARRITO -->
                    </div>
                  </div>
                </div>
              </div>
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
              Elige la sucursal con la que deseas operar.
            </div>
          </div>

          <button type="button" class="btn-close" @click="cerrarModalSucursal"></button>
        </div>

        <div class="modal-box-body">
          <div v-if="sucursales.length === 0" class="empty-products">
            <i class="bi bi-building empty-products-icon"></i>
            <div class="empty-products-title">No hay sucursales disponibles</div>
            <div class="empty-products-text">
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
            Debes seleccionar una sucursal para buscar productos y registrar compras.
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

    <!-- MODAL PROVEEDOR -->
    <div
      v-if="mostrarModalProveedorSelector"
      class="modal-overlay"
      @click.self="cerrarModalProveedorSelector"
    >
      <div class="modal-box">
        <div class="modal-box-header">
          <h5 class="mb-0">Seleccionar proveedor</h5>
          <button type="button" class="btn-close" @click="cerrarModalProveedorSelector"></button>
        </div>

        <div class="modal-box-body">
          <div class="mb-3">
            <div class="form-check form-check-inline">
              <input
                class="form-check-input"
                type="radio"
                id="provListadoModal"
                value="LISTADO"
                v-model="proveedorModoTemporal"
              />
              <label class="form-check-label" for="provListadoModal">
                Seleccionar de lista
              </label>
            </div>

            <div class="form-check form-check-inline">
              <input
                class="form-check-input"
                type="radio"
                id="provNitModal"
                value="NIT"
                v-model="proveedorModoTemporal"
              />
              <label class="form-check-label" for="provNitModal">
                Buscar por NIT
              </label>
            </div>
          </div>

          <div v-if="proveedorModoTemporal === 'LISTADO'">
            <div class="input-group input-group-sm mb-2">
              <span class="input-group-text">Buscar</span>
              <input
                v-model.trim="searchProveedor"
                type="text"
                class="form-control"
                placeholder="Nombre o NIT del proveedor"
              />
              <button
                class="btn btn-outline-secondary"
                type="button"
                @click="cargarProveedores"
              >
                Recargar
              </button>
            </div>

            <select
              v-model.number="proveedorIdTemporal"
              class="form-select form-select-sm"
            >
              <option :value="null">-- Selecciona proveedor --</option>
              <option
                v-for="p in proveedoresFiltrados"
                :key="p.id"
                :value="p.id"
              >
                {{ p.nombre }} <span v-if="p.nit">({{ p.nit }})</span>
              </option>
            </select>
          </div>

          <div v-else>
            <div class="input-group input-group-sm mb-2">
              <span class="input-group-text">NIT</span>
              <input
                v-model.trim="proveedorNitTemporal"
                type="text"
                class="form-control"
                placeholder="Ej: 1234567-8"
                :disabled="isBuscandoProveedor || guardando"
                @keyup.enter="buscarProveedorPorNitTemporal"
              />
              <button
                class="btn btn-outline-secondary"
                type="button"
                @click="buscarProveedorPorNitTemporal"
                :disabled="isBuscandoProveedor || guardando"
              >
                {{ isBuscandoProveedor ? 'Buscando...' : 'Buscar' }}
              </button>
            </div>

            <div class="small text-muted">
              Si no existe el NIT, podrás crear el proveedor.
            </div>

            <div v-if="proveedorTemporalEncontrado" class="client-preview mt-3">
              <div><strong>Nombre:</strong> {{ proveedorNombreTemporal }}</div>
              <div><strong>NIT:</strong> {{ proveedorNitTemporal }}</div>
              <div v-if="proveedorTelefonoTemporal"><strong>Teléfono:</strong> {{ proveedorTelefonoTemporal }}</div>
              <div v-if="proveedorCorreoTemporal"><strong>Correo:</strong> {{ proveedorCorreoTemporal }}</div>
              <div v-if="proveedorDireccionTemporal"><strong>Dirección:</strong> {{ proveedorDireccionTemporal }}</div>
            </div>
          </div>
        </div>

        <div class="modal-box-footer">
          <button type="button" class="btn btn-secondary btn-sm" @click="cerrarModalProveedorSelector">
            Cancelar
          </button>
          <button type="button" class="btn btn-primary btn-sm" @click="confirmarProveedorTemporal">
            Continuar
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL BUSCAR PRODUCTOS -->
    <div
      v-if="mostrarModalBuscarProductos"
      class="modal-overlay"
      @click.self="cerrarModalBuscarProductos"
    >
      <div class="modal-box modal-box-xl">
        <div class="modal-box-header">
          <div>
            <h5 class="mb-0">Buscar productos</h5>
            <div class="small text-muted">
              Selecciona un producto para agregarlo a la compra.
            </div>
          </div>

          <button type="button" class="btn-close" @click="cerrarModalBuscarProductos"></button>
        </div>

        <div class="modal-box-body d-flex flex-column min-h-0">
          <div class="product-search-bar">
            <div class="input-group">
              <input
                ref="busquedaProductoInput"
                v-model.trim="search"
                type="text"
                class="form-control form-control-sm"
                placeholder="Buscar por nombre o código"
                @keyup.enter="buscarProductos(true)"
              />
              <button
                class="btn btn-primary btn-sm"
                @click="buscarProductos(true)"
                :disabled="isLoadingProductos"
              >
                {{ isLoadingProductos ? 'Buscando...' : 'Buscar' }}
              </button>
            </div>

            <div v-if="productosError" class="alert alert-danger py-2 small mt-2 mb-0">
              {{ productosError }}
            </div>
          </div>

          <div class="product-modal-list mt-3">
            <div v-if="isLoadingProductos && productos.length === 0" class="text-muted small">
              Cargando productos...
            </div>

            <div v-else-if="productos.length === 0" class="empty-products">
              <i class="bi bi-search empty-products-icon"></i>
              <div class="empty-products-title">Sin resultados</div>
              <div class="empty-products-text">
                Intenta buscar por nombre o código.
              </div>
            </div>

            <div v-else class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
              <div class="col" v-for="prod in productos" :key="prod.id">
                <div class="product-pick-card" @click="seleccionarProductoDesdeBuscador(prod)">
                  <div class="product-pick-card__name">
                    {{ prod.nombre }}
                  </div>

                  <div v-if="prod.categoria" class="product-pick-card__category">
                    {{ prod.categoria.nombre }}
                  </div>

                  <div v-if="prod.codigo" class="product-pick-card__category">
                    Código: {{ prod.codigo }}
                  </div>

                  <div class="product-pick-card__footer">
                    <div class="product-pick-card__price">
                      Q {{ Number(precioSugerido(prod)).toFixed(2) }}
                    </div>

                    <div class="product-pick-card__stock text-muted">
                      Precio sugerido
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-box-footer">
          <button type="button" class="btn btn-secondary btn-sm" @click="cerrarModalBuscarProductos">
            Cerrar
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL AGREGAR PRODUCTO -->
    <div
      v-if="mostrarModal && productoSeleccionado"
      class="modal-overlay"
      @click.self="cerrarModal"
    >
      <div class="modal-box">
        <div class="modal-box-header">
          <h5 class="mb-0">Agregar a compra</h5>
          <button type="button" class="btn-close" @click="cerrarModal"></button>
        </div>

        <div class="modal-box-body">
          <p class="mb-2 small">
            <strong>{{ productoSeleccionado.nombre }}</strong><br />
            <span class="text-muted" v-if="productoSeleccionado.codigo">
              Código: {{ productoSeleccionado.codigo }}
            </span>
          </p>

          <div class="mb-2">
            <label class="form-label mb-1 small">Cantidad</label>
            <input
              type="number"
              min="1"
              step="1"
              v-model.number="cantidadTemp"
              class="form-control form-control-sm"
              @keyup.enter="confirmarAgregar"
            />
          </div>

          <div class="mb-2">
            <label class="form-label mb-1 small">Precio de compra</label>
            <input
              type="number"
              min="0"
              step="0.01"
              v-model.number="precioTemp"
              class="form-control form-control-sm"
              @keyup.enter="confirmarAgregar"
            />
            <div class="form-text">
              Sugerido: Q {{ Number(precioSugerido(productoSeleccionado)).toFixed(2) }}
            </div>
          </div>

          <div class="small text-muted">
            Total línea:
            <strong>
              Q {{ (Number(cantidadTemp || 0) * Number(precioTemp || 0)).toFixed(2) }}
            </strong>
          </div>
        </div>

        <div class="modal-box-footer">
          <button class="btn btn-secondary btn-sm" @click="cerrarModal">
            Cancelar
          </button>
          <button class="btn btn-primary btn-sm" @click="confirmarAgregar">
            Agregar
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL CREAR PROVEEDOR -->
    <div
      v-if="mostrarModalProveedor"
      class="modal-overlay"
      @click.self="cerrarModalProveedor"
    >
      <div class="modal-box">
        <div class="modal-box-header">
          <h5 class="mb-0">Crear proveedor</h5>
          <button
            type="button"
            class="btn-close"
            @click="cerrarModalProveedor"
          ></button>
        </div>

        <div class="modal-box-body">
          <div class="alert alert-info py-2 small">
            No existe un proveedor con el NIT
            <strong>{{ proveedorNitCrear }}</strong>. Puedes crearlo aquí.
          </div>

          <div class="mb-2">
            <label class="form-label mb-1 small">NIT</label>
            <input
              v-model.trim="proveedorNitCrear"
              type="text"
              class="form-control form-control-sm"
              :disabled="guardandoProveedor"
            />
          </div>

          <div class="mb-2">
            <label class="form-label mb-1 small">Nombre *</label>
            <input
              v-model.trim="proveedorNombreCrear"
              type="text"
              class="form-control form-control-sm"
              :disabled="guardandoProveedor"
              placeholder="Ej: Distribuidora X"
            />
          </div>

          <div class="mb-2">
            <label class="form-label mb-1 small">Teléfono (opcional)</label>
            <input
              v-model.trim="proveedorTelefonoCrear"
              type="text"
              class="form-control form-control-sm"
              :disabled="guardandoProveedor"
            />
          </div>

          <div class="mb-2">
            <label class="form-label mb-1 small">Correo (opcional)</label>
            <input
              v-model.trim="proveedorCorreoCrear"
              type="email"
              class="form-control form-control-sm"
              :disabled="guardandoProveedor"
            />
          </div>

          <div class="mb-2">
            <label class="form-label mb-1 small">Dirección (opcional)</label>
            <input
              v-model.trim="proveedorDireccionCrear"
              type="text"
              class="form-control form-control-sm"
              :disabled="guardandoProveedor"
            />
          </div>

          <div v-if="proveedorModalError" class="alert alert-danger py-2 small">
            {{ proveedorModalError }}
          </div>
        </div>

        <div class="modal-box-footer">
          <button
            class="btn btn-secondary btn-sm"
            @click="cerrarModalProveedor"
            :disabled="guardandoProveedor"
          >
            Cancelar
          </button>
          <button
            class="btn btn-primary btn-sm"
            @click="crearProveedor"
            :disabled="guardandoProveedor"
          >
            {{ guardandoProveedor ? 'Guardando...' : 'Crear proveedor' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import apiClient from '../../api/client';
import { useAuthStore } from '../../stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const busquedaProductoInput = ref(null);

// productos
const search = ref('');
const productos = ref([]);
const carrito = ref([]);
const isLoadingProductos = ref(false);
const productosError = ref('');

// ui
const guardando = ref(false);
const error = ref('');
const mensaje = ref('');

// proveedores
const proveedores = ref([]);
const searchProveedor = ref('');
const proveedorId = ref(null);

const proveedorModoTemporal = ref('LISTADO');
const proveedorIdTemporal = ref(null);
const proveedorNitTemporal = ref('');
const proveedorNombreTemporal = ref('');
const proveedorTelefonoTemporal = ref('');
const proveedorCorreoTemporal = ref('');
const proveedorDireccionTemporal = ref('');
const proveedorTemporalEncontrado = ref(false);

const isBuscandoProveedor = ref(false);
const mostrarModalProveedorSelector = ref(false);

// modal crear proveedor
const mostrarModalProveedor = ref(false);
const guardandoProveedor = ref(false);
const proveedorModalError = ref('');

const proveedorNitCrear = ref('');
const proveedorNombreCrear = ref('');
const proveedorTelefonoCrear = ref('');
const proveedorCorreoCrear = ref('');
const proveedorDireccionCrear = ref('');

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
  if (sucursalIdToken.value) return Number(sucursalIdToken.value);
  if (esSuperAdmin.value && sucursalIdSeleccionada.value) return Number(sucursalIdSeleccionada.value);
  return null;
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

const sucursalLabelDetalle = computed(() => {
  if (!esSuperAdmin.value) return '';
  if (!sucursalIdSeleccionada.value) return 'No seleccionada';
  return sucursalSeleccionadaObj.value
    ? `${sucursalSeleccionadaObj.value.nombre} (ID ${sucursalSeleccionadaObj.value.id})`
    : `ID ${sucursalIdSeleccionada.value}`;
});

// modal producto
const mostrarModalBuscarProductos = ref(false);
const mostrarModal = ref(false);
const productoSeleccionado = ref(null);
const cantidadTemp = ref(1);
const precioTemp = ref(0);

// helpers
const precioSugerido = (prod) =>
  prod?.precioCompra ?? prod?.costoCompra ?? prod?.precioVenta ?? 0;

const subtotal = computed(() =>
  carrito.value.reduce(
    (acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 0),
    0,
  ),
);

const total = computed(() => subtotal.value);

const proveedorSeleccionado = computed(
  () => proveedores.value.find((p) => Number(p.id) === Number(proveedorId.value)) || null,
);

const proveedoresFiltrados = computed(() => {
  const term = (searchProveedor.value || '').trim().toLowerCase();
  if (!term) return proveedores.value;

  return proveedores.value.filter((p) => {
    const nombre = String(p?.nombre || '').toLowerCase();
    const nit = String(p?.nit || '').toLowerCase();
    return `${nombre} ${nit}`.includes(term);
  });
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

const clearAlertsSoon = () => {
  setTimeout(() => {
    if (mensaje.value) mensaje.value = '';
  }, 3500);
};

const limpiarBusquedaProductos = () => {
  search.value = '';
  productos.value = [];
  productosError.value = '';
};

const limpiarProveedorTemporal = () => {
  proveedorModoTemporal.value = 'LISTADO';
  proveedorIdTemporal.value = null;
  proveedorNitTemporal.value = '';
  proveedorNombreTemporal.value = '';
  proveedorTelefonoTemporal.value = '';
  proveedorCorreoTemporal.value = '';
  proveedorDireccionTemporal.value = '';
  proveedorTemporalEncontrado.value = false;
};

// cargas
const cargarSucursales = async () => {
  try {
    const resp = await apiClient.get('/sucursales');
    sucursales.value = Array.isArray(resp.data) ? resp.data : (resp.data?.data ?? []);
  } catch (err) {
    console.error(err);
    productosError.value = 'Error cargando sucursales.';
  }
};

const cargarProveedores = async () => {
  try {
    const resp = await apiClient.get('/proveedores');
    proveedores.value = Array.isArray(resp.data) ? resp.data : (resp.data?.data ?? []);
  } catch (err) {
    console.error(err);
    error.value = 'Error cargando proveedores';
  }
};

// sucursal modal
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

const confirmarSucursal = () => {
  if (!sucursalIdTemporal.value) {
    error.value = 'Debes seleccionar una sucursal para operar.';
    return;
  }

  sucursalIdSeleccionada.value = Number(sucursalIdTemporal.value);
  carrito.value = [];
  limpiarBusquedaProductos();
  cerrarModalSucursal();

  mensaje.value = 'Sucursal seleccionada correctamente.';
  clearAlertsSoon();
};

// proveedores modal
const abrirModalProveedorSelector = async () => {
  await cargarProveedores();
  proveedorIdTemporal.value = proveedorId.value ?? null;
  proveedorModoTemporal.value = 'LISTADO';
  proveedorNitTemporal.value = '';
  proveedorNombreTemporal.value = '';
  proveedorTelefonoTemporal.value = '';
  proveedorCorreoTemporal.value = '';
  proveedorDireccionTemporal.value = '';
  proveedorTemporalEncontrado.value = false;
  mostrarModalProveedorSelector.value = true;
};

const cerrarModalProveedorSelector = () => {
  mostrarModalProveedorSelector.value = false;
  limpiarProveedorTemporal();
};

const buscarProveedorPorNitTemporal = async () => {
  error.value = '';
  mensaje.value = '';
  proveedorTemporalEncontrado.value = false;
  proveedorIdTemporal.value = null;

  const nitRaw = (proveedorNitTemporal.value || '').trim();
  if (!nitRaw) return;

  const nit = nitRaw.toUpperCase();

  isBuscandoProveedor.value = true;
  try {
    const resp = await apiClient.get(`/proveedores/nit/${encodeURIComponent(nit)}`);
    const p = resp.data;

    if (p?.id) {
      proveedorIdTemporal.value = p.id;
      proveedorNitTemporal.value = nit;
      proveedorNombreTemporal.value = p.nombre || '';
      proveedorTelefonoTemporal.value = p.telefono || '';
      proveedorCorreoTemporal.value = p.correo || '';
      proveedorDireccionTemporal.value = p.direccion || '';
      proveedorTemporalEncontrado.value = true;

      const ya = proveedores.value.find((x) => Number(x.id) === Number(p.id));
      if (!ya) proveedores.value.unshift(p);

      mensaje.value = 'Proveedor cargado correctamente.';
      clearAlertsSoon();
    } else {
      abrirModalCrearProveedor(nit);
    }
  } catch (err) {
    if (handleAuthError(err)) return;

    const status = err?.response?.status;
    if (status === 404) abrirModalCrearProveedor(nit);
    else {
      console.error(err);
      error.value = 'Error buscando proveedor por NIT.';
    }
  } finally {
    isBuscandoProveedor.value = false;
  }
};

const confirmarProveedorTemporal = async () => {
  if (proveedorModoTemporal.value === 'LISTADO') {
    if (!proveedorIdTemporal.value) {
      error.value = 'Debes seleccionar un proveedor.';
      return;
    }

    proveedorId.value = Number(proveedorIdTemporal.value);
    mostrarModalProveedorSelector.value = false;
    limpiarProveedorTemporal();
    return;
  }

  const nit = (proveedorNitTemporal.value || '').trim().toUpperCase();
  if (!nit) {
    error.value = 'Debes ingresar un NIT para buscar.';
    return;
  }

  if (!proveedorTemporalEncontrado.value && !proveedorNombreTemporal.value.trim()) {
    await buscarProveedorPorNitTemporal();
    return;
  }

  if (proveedorTemporalEncontrado.value) {
    proveedorId.value = Number(proveedorIdTemporal.value);
    mostrarModalProveedorSelector.value = false;
    limpiarProveedorTemporal();
    return;
  }

  abrirModalCrearProveedor(nit);
};

const abrirModalCrearProveedor = (nit) => {
  proveedorModalError.value = '';
  mostrarModalProveedor.value = true;

  proveedorNitCrear.value = String(nit || '').trim().toUpperCase();
  proveedorNombreCrear.value = '';
  proveedorTelefonoCrear.value = '';
  proveedorCorreoCrear.value = '';
  proveedorDireccionCrear.value = '';
};

const cerrarModalProveedor = () => {
  if (guardandoProveedor.value) return;
  mostrarModalProveedor.value = false;
  proveedorModalError.value = '';
};

const crearProveedor = async () => {
  proveedorModalError.value = '';

  const nit = (proveedorNitCrear.value || '').trim().toUpperCase();
  const nombre = (proveedorNombreCrear.value || '').trim();

  if (!nit) return (proveedorModalError.value = 'El NIT es obligatorio.');
  if (!nombre) return (proveedorModalError.value = 'El nombre del proveedor es obligatorio.');

  guardandoProveedor.value = true;
  try {
    const payload = {
      nombre,
      nit,
      telefono: proveedorTelefonoCrear.value || undefined,
      correo: proveedorCorreoCrear.value || undefined,
      direccion: proveedorDireccionCrear.value || undefined,
      activo: true,
    };

    const resp = await apiClient.post('/proveedores', payload);
    const nuevo = resp.data;

    if (nuevo?.id) {
      proveedores.value.unshift(nuevo);
      proveedorId.value = Number(nuevo.id);

      mostrarModalProveedor.value = false;
      mostrarModalProveedorSelector.value = false;
      mensaje.value = 'Proveedor creado y seleccionado.';
      clearAlertsSoon();
      limpiarProveedorTemporal();
    } else {
      proveedorModalError.value = 'No se pudo crear el proveedor.';
    }
  } catch (err) {
    if (handleAuthError(err)) return;
    console.error(err);
    proveedorModalError.value =
      err?.response?.data?.message || 'Error creando el proveedor. Revisa datos (NIT único).';
  } finally {
    guardandoProveedor.value = false;
  }
};

// productos
let searchTimer = null;

const buscarProductos = async (force = false) => {
  const term = (search.value || '').trim();

  if (!force) {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => buscarProductos(true), 350);
    return;
  }

  if (!puedeOperar.value) {
    productos.value = [];
    productosError.value = esSuperAdmin.value
      ? 'Selecciona una sucursal para operar compras.'
      : 'No tienes sucursal asignada.';
    return;
  }

  productosError.value = '';
  isLoadingProductos.value = true;

  try {
    const resp = await apiClient.get('/productos', {
      params: { search: term || undefined, limit: 60, offset: 0 },
    });

    productos.value = resp.data?.data ?? [];
  } catch (err) {
    if (handleAuthError(err)) return;
    console.error(err);
    productosError.value = err?.response?.data?.message || 'Error cargando productos';
  } finally {
    isLoadingProductos.value = false;
  }
};

const abrirModalBuscarProductos = async () => {
  error.value = '';
  mensaje.value = '';

  if (!puedeOperar.value) {
    error.value = esSuperAdmin.value
      ? 'Selecciona una sucursal para operar compras.'
      : 'No tienes sucursal asignada.';
    return;
  }

  limpiarBusquedaProductos();
  mostrarModalBuscarProductos.value = true;

  await buscarProductos(true);
  await nextTick();
  busquedaProductoInput.value?.focus?.();
};

const cerrarModalBuscarProductos = () => {
  mostrarModalBuscarProductos.value = false;
  limpiarBusquedaProductos();
};

const seleccionarProductoDesdeBuscador = (producto) => {
  cerrarModalBuscarProductos();
  abrirModalAgregar(producto);
};

// carrito
const abrirModalAgregar = (producto) => {
  error.value = '';
  mensaje.value = '';

  if (!puedeOperar.value) {
    error.value = esSuperAdmin.value
      ? 'Selecciona una sucursal para operar compras.'
      : 'No tienes sucursal asignada.';
    return;
  }

  productoSeleccionado.value = producto;
  cantidadTemp.value = 1;
  precioTemp.value = Number(precioSugerido(producto));
  mostrarModal.value = true;
};

const cerrarModal = () => {
  mostrarModal.value = false;
  productoSeleccionado.value = null;
  cantidadTemp.value = 1;
  precioTemp.value = 0;
};

const confirmarAgregar = () => {
  if (!productoSeleccionado.value) return;

  const cantidad = Number(cantidadTemp.value || 0);
  const precio = Number(precioTemp.value || 0);

  if (cantidad <= 0) return (error.value = 'La cantidad debe ser mayor que cero.');
  if (precio < 0) return (error.value = 'El precio no puede ser negativo.');

  const existente = carrito.value.find((i) => i.producto.id === productoSeleccionado.value.id);
  if (existente) {
    existente.cantidad += cantidad;
    existente.precio = precio;
  } else {
    carrito.value.push({ producto: productoSeleccionado.value, cantidad, precio });
  }

  error.value = '';
  cerrarModal();
};

const cambiarCantidad = (item, nuevaCantidad) => {
  const n = Number(nuevaCantidad || 0);
  if (n <= 0) {
    carrito.value = carrito.value.filter((i) => i.producto.id !== item.producto.id);
    return;
  }
  item.cantidad = n;
};

const removerDelCarrito = (item) => {
  carrito.value = carrito.value.filter((i) => i.producto.id !== item.producto.id);
};

const irComprasListado = () => router.push({ name: 'compras' });

// confirmar compra
const confirmarCompra = async () => {
  error.value = '';
  mensaje.value = '';

  if (!puedeOperar.value) {
    error.value = esSuperAdmin.value
      ? 'Selecciona una sucursal para operar compras.'
      : 'No tienes sucursal asignada.';
    return;
  }

  if (carrito.value.length === 0) return (error.value = 'No hay productos en el carrito.');
  if (!proveedorId.value) return (error.value = 'Debes seleccionar un proveedor.');

  for (const item of carrito.value) {
    const c = Number(item.cantidad || 0);
    const p = Number(item.precio || 0);
    if (c <= 0) return (error.value = 'Hay un producto con cantidad inválida.');
    if (p < 0) return (error.value = 'Hay un producto con precio inválido.');
  }

  guardando.value = true;
  try {
    const detalles = carrito.value.map((item) => ({
      productoId: item.producto.id,
      cantidad: Number(item.cantidad),
      precio: Number(item.precio),
    }));

    const payload = {
      fecha: new Date().toISOString(),
      proveedorId: Number(proveedorId.value),
      sucursalId: Number(sucursalIdOperativa.value),
      detalles,
    };

    await apiClient.post('/compras', payload);

    carrito.value = [];
    proveedorId.value = null;

    mensaje.value = 'Compra registrada correctamente (inventario actualizado).';
    clearAlertsSoon();
  } catch (err) {
    if (handleAuthError(err)) return;
    console.error(err);
    error.value =
      err?.response?.data?.message ||
      'Error registrando la compra. Revisa proveedor, productos y permisos.';
  } finally {
    guardando.value = false;
  }
};

// watchers
watch(search, () => {
  if (mostrarModalBuscarProductos.value) {
    buscarProductos(false);
  }
});

watch(sucursalIdSeleccionada, () => {
  carrito.value = [];
  limpiarBusquedaProductos();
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
    await cargarProveedores();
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

  await cargarProveedores();
});
</script>

<style scoped>
.pos-root {
  min-height: calc(100vh - 72px);
}

.pos-shell {
  min-height: calc(100vh - 88px);
}

.pos-panel {
  background: #ffffff;
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 18px;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
}

.pos-panel-main {
  overflow: hidden;
}

.pos-main-body {
  display: flex;
  flex-direction: column;
  min-height: calc(100vh - 120px);
  padding: 14px;
}

.cart-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.topbar-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.cart-title {
  font-size: 22px;
  font-weight: 800;
  color: #0f172a;
}

.cart-subtitle {
  color: #64748b;
  font-size: 12px;
}

.inner-card {
  background: linear-gradient(180deg, #ffffff, #f8fafc);
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 16px;
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.04);
  overflow: hidden;
}

.inner-card-header {
  padding: 10px 12px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.16);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.inner-card-body {
  padding: 12px;
}

.section-title {
  font-size: 14px;
  font-weight: 800;
  color: #0f172a;
}

.client-summary.compact {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.client-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-bottom: 6px;
  border-bottom: 1px dashed rgba(148, 163, 184, 0.2);
}

.client-label {
  font-size: 10px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
}

.client-value {
  font-size: 12px;
  color: #0f172a;
  font-weight: 600;
  word-break: break-word;
}

.client-preview {
  border: 1px solid rgba(148, 163, 184, 0.16);
  border-radius: 12px;
  background: #f8fafc;
  padding: 10px;
  font-size: 12px;
}

.cart-items {
  min-height: 0;
  overflow-y: auto;
  padding-right: 4px;
}

.empty-cart {
  min-height: 260px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #64748b;
  text-align: center;
}

.empty-cart-icon {
  font-size: 38px;
  margin-bottom: 8px;
  color: #94a3b8;
}

.empty-cart-title {
  font-size: 15px;
  font-weight: 800;
  color: #334155;
}

.empty-cart-text {
  font-size: 12px;
  max-width: 280px;
}

.cart-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 10px;
  align-items: start;
  padding: 10px 0;
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
}

.cart-item__name {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
}

.cart-item__meta {
  font-size: 11px;
  line-height: 1.2;
  color: #64748b;
}

.cart-inline-fields {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.inline-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.inline-field label {
  font-size: 10px;
  color: #64748b;
  font-weight: 700;
  text-transform: uppercase;
}

.inline-field-price {
  min-width: 120px;
}

.cart-item__actions {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.cart-item__actions-right {
  display: flex;
  flex-direction: column;
  align-items: end;
  gap: 8px;
}

.cart-item__subtotal {
  font-size: 13px;
  font-weight: 800;
  color: #0f172a;
  text-align: right;
  min-width: 72px;
}

.cart-summary {
  border-top: 1px solid rgba(148, 163, 184, 0.16);
  padding-top: 10px;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
  color: #334155;
  font-size: 12px;
}

.summary-row--total {
  font-size: 18px;
  font-weight: 800;
  color: #0f172a;
  margin-top: 4px;
}

.cart-summary-actions {
  margin-top: 10px;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  flex-wrap: wrap;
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

.product-search-bar {
  flex-shrink: 0;
}

.product-modal-list {
  min-height: 0;
  overflow-y: auto;
}

.product-pick-card {
  height: 100%;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid rgba(148, 163, 184, 0.16);
  background: linear-gradient(180deg, #ffffff, #f8fafc);
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.04);
  cursor: pointer;
  transition: 0.18s ease;
}

.product-pick-card:hover {
  transform: translateY(-2px);
  border-color: rgba(37, 99, 235, 0.24);
  box-shadow: 0 12px 20px rgba(15, 23, 42, 0.07);
}

.product-pick-card__name {
  font-size: 13px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.2;
}

.product-pick-card__category {
  font-size: 11px;
  color: #64748b;
  margin-top: 4px;
}

.product-pick-card__footer {
  margin-top: 10px;
}

.product-pick-card__price {
  font-size: 15px;
  font-weight: 800;
  color: #059669;
}

.product-pick-card__stock {
  font-size: 11px;
  margin-top: 4px;
}

.empty-products {
  min-height: 220px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: #64748b;
  text-align: center;
}

.empty-products-icon {
  font-size: 34px;
  margin-bottom: 8px;
  color: #94a3b8;
}

.empty-products-title {
  font-size: 15px;
  font-weight: 800;
  color: #334155;
}

.empty-products-text {
  font-size: 12px;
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
  .pos-root,
  .pos-shell {
    min-height: auto;
  }

  .pos-main-body {
    min-height: auto;
  }

  .cart-topbar {
    flex-direction: column;
    align-items: stretch;
  }

  .topbar-actions {
    width: 100%;
  }

  .topbar-actions .btn {
    flex: 1;
  }

  .cart-item {
    grid-template-columns: 1fr;
  }

  .cart-item__actions-right {
    align-items: start;
  }

  .cart-item__subtotal {
    text-align: left;
    min-width: 0;
  }

  .cart-summary-actions {
    justify-content: stretch;
  }

  .cart-summary-actions .btn {
    width: 100%;
  }

  .empty-cart {
    min-height: 180px;
  }
}

@media (max-width: 576px) {
  .pos-main-body {
    padding: 10px;
  }

  .inner-card-body,
  .inner-card-header,
  .modal-box-header,
  .modal-box-footer,
  .modal-box-body {
    padding: 10px;
  }

  .cart-title {
    font-size: 18px;
  }

  .cart-subtitle {
    font-size: 11px;
  }
}
</style>