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
                        <h2 class="cart-title mb-1">Punto de Venta</h2>
                        <p class="cart-subtitle mb-0">
                          Gestiona productos, cliente y cobro desde una sola pantalla.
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
                          @click="abrirModalClienteSelector"
                          :disabled="guardando"
                        >
                          <i class="bi bi-person me-1"></i>
                          Cliente
                        </button>

                        <button
                          class="btn btn-primary btn-sm"
                          @click="abrirModalBuscarProductos"
                          :disabled="!puedeOperar || guardando"
                        >
                          <i class="bi bi-search me-1"></i>
                          Buscar productos
                        </button>
                      </div>
                    </div>

                    <div class="row g-3 flex-grow-1 min-h-0">
                      <div class="col-lg-4">
                        <div class="inner-card h-100">
                          <div class="inner-card-header">
                            <div class="section-title mb-0">Cliente</div>
                            <button
                              class="btn btn-outline-primary btn-xs"
                              @click="abrirModalClienteSelector"
                              :disabled="guardando"
                            >
                              Cambiar
                            </button>
                          </div>

                          <div class="inner-card-body">
                            <div class="client-summary compact">
                              <div class="client-row" v-if="esSuperAdmin">
                                <span class="client-label">Sucursal</span>
                                <span class="client-value">{{ sucursalLabelDetalle }}</span>
                              </div>

                              <div class="client-row">
                                <span class="client-label">Modo</span>
                                <span class="client-value">
                                  {{ clienteModo === 'CF' ? 'Consumidor final' : 'Cliente con NIT' }}
                                </span>
                              </div>

                              <div class="client-row">
                                <span class="client-label">NIT</span>
                                <span class="client-value">{{ clienteNitMostrado }}</span>
                              </div>

                              <div class="client-row">
                                <span class="client-label">Nombre</span>
                                <span class="client-value">{{ clienteNombreMostrado }}</span>
                              </div>

                              <template v-if="clienteModo === 'PERSONALIZADO'">
                                <div v-if="clienteDireccion" class="client-row">
                                  <span class="client-label">Dirección</span>
                                  <span class="client-value">{{ clienteDireccion }}</span>
                                </div>

                                <div v-if="clienteTelefono" class="client-row">
                                  <span class="client-label">Teléfono</span>
                                  <span class="client-value">{{ clienteTelefono }}</span>
                                </div>

                                <div v-if="clienteCorreo" class="client-row">
                                  <span class="client-label">Correo</span>
                                  <span class="client-value">{{ clienteCorreo }}</span>
                                </div>

                                <div class="mt-2">
                                  <span v-if="clienteId" class="badge bg-success">
                                    Cliente cargado
                                  </span>
                                  <span v-else class="badge bg-warning text-dark">
                                    Pendiente
                                  </span>
                                </div>
                              </template>
                            </div>
                          </div>
                        </div>
                      </div>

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
                                <i class="bi bi-cart3 empty-cart-icon"></i>
                                <div class="empty-cart-title">No hay productos en el carrito</div>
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

                                  <div class="cart-item__meta">
                                    Q {{ Number(item.precio || 0).toFixed(2) }} x {{ item.cantidad }}
                                  </div>

                                  <div class="cart-item__stock">
                                    <span
                                      :class="stockDisponible(item.producto) - item.cantidad <= 0 ? 'text-danger' : 'text-muted'"
                                    >
                                      Stock restante:
                                      {{ stockDisponible(item.producto) - item.cantidad }}
                                    </span>
                                  </div>
                                </div>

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

                                  <button
                                    class="btn btn-danger btn-xs"
                                    @click="removerDelCarrito(item)"
                                    :disabled="guardando"
                                  >
                                    x
                                  </button>
                                </div>

                                <div class="cart-item__subtotal">
                                  Q {{ (Number(item.precio || 0) * Number(item.cantidad || 0)).toFixed(2) }}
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
                                  @click="abrirModalPago"
                                  :disabled="guardando"
                                >
                                  {{ guardando ? 'Guardando...' : 'Finalizar venta' }}
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <!-- /contenido -->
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
        <div
          class="col-12 col-md-6"
          v-for="s in sucursales"
          :key="s.id"
        >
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
        Debes seleccionar una sucursal para buscar productos y vender.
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

    <!-- MODAL CLIENTE SELECTOR -->
    <div
      v-if="mostrarModalClienteSelector"
      class="modal-overlay"
      @click.self="cerrarModalClienteSelector"
    >
      <div class="modal-box">
        <div class="modal-box-header">
          <h5 class="mb-0">Seleccionar cliente</h5>
          <button type="button" class="btn-close" @click="cerrarModalClienteSelector"></button>
        </div>

        <div class="modal-box-body">
          <div class="mb-3">
            <div class="form-check form-check-inline">
              <input
                class="form-check-input"
                type="radio"
                id="clienteCFModal"
                value="CF"
                v-model="clienteModoTemporal"
                :disabled="guardando"
              />
              <label class="form-check-label" for="clienteCFModal">Consumidor final</label>
            </div>

            <div class="form-check form-check-inline">
              <input
                class="form-check-input"
                type="radio"
                id="clientePersonalizadoModal"
                value="PERSONALIZADO"
                v-model="clienteModoTemporal"
                :disabled="guardando"
              />
              <label class="form-check-label" for="clientePersonalizadoModal">Cliente con NIT</label>
            </div>
          </div>

          <div v-if="clienteModoTemporal === 'CF'" class="small text-muted">
            Se usará Consumidor Final para esta venta.
          </div>

          <div v-else>
            <div class="input-group input-group-sm">
              <span class="input-group-text">NIT</span>
              <input
                v-model.trim="clienteNitTemporal"
                type="text"
                class="form-control"
                placeholder="Ej: 1234567-8"
                :disabled="isBuscandoCliente || guardando"
                @keyup.enter="buscarClientePorNitTemporal"
              />
              <button
                class="btn btn-outline-secondary"
                type="button"
                @click="buscarClientePorNitTemporal"
                :disabled="isBuscandoCliente || guardando"
              >
                {{ isBuscandoCliente ? 'Buscando...' : 'Buscar' }}
              </button>
            </div>

            <div class="small text-muted mt-2">
              Si el NIT no existe, podrás crear el cliente.
            </div>

            <div v-if="clienteTemporalEncontrado" class="client-preview mt-3">
              <div><strong>Nombre:</strong> {{ clienteNombreTemporal }}</div>
              <div><strong>NIT:</strong> {{ clienteNitTemporal }}</div>
              <div v-if="clienteDireccionTemporal"><strong>Dirección:</strong> {{ clienteDireccionTemporal }}</div>
              <div v-if="clienteTelefonoTemporal"><strong>Teléfono:</strong> {{ clienteTelefonoTemporal }}</div>
              <div v-if="clienteCorreoTemporal"><strong>Correo:</strong> {{ clienteCorreoTemporal }}</div>
            </div>
          </div>
        </div>

        <div class="modal-box-footer">
          <button type="button" class="btn btn-secondary btn-sm" @click="cerrarModalClienteSelector">
            Cancelar
          </button>

          <button
            v-if="clienteModoTemporal === 'CF'"
            type="button"
            class="btn btn-primary btn-sm"
            @click="confirmarClienteCF"
          >
            Usar consumidor final
          </button>

          <button
            v-else
            type="button"
            class="btn btn-primary btn-sm"
            @click="confirmarClienteTemporal"
          >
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
              Selecciona un producto para agregarlo al carrito.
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

                  <div class="product-pick-card__footer">
                    <div class="product-pick-card__price">
                      Q {{ Number(prod.precioVenta || 0).toFixed(2) }}
                    </div>

                    <div
                      class="product-pick-card__stock"
                      :class="
                        stockDisponible(prod) <= 0
                          ? 'text-danger'
                          : stockDisponible(prod) <= 5
                          ? 'text-warning'
                          : 'text-muted'
                      "
                    >
                      Stock: {{ stockDisponible(prod) }}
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

    <!-- MODAL CANTIDAD -->
    <div
      v-if="mostrarModalCantidad && productoSeleccionado"
      class="modal-overlay"
      @click.self="cerrarModalCantidad"
    >
      <div class="modal-box">
        <div class="modal-box-header">
          <h5 class="mb-0">Agregar producto</h5>
          <button type="button" class="btn-close" @click="cerrarModalCantidad"></button>
        </div>

        <div class="modal-box-body">
          <p class="mb-2 small">
            <strong>{{ productoSeleccionado.nombre }}</strong><br />
            <span class="text-muted">
              Precio: Q {{ Number(productoSeleccionado.precioVenta || 0).toFixed(2) }} ·
              Stock disponible: {{ stockDisponible(productoSeleccionado) }}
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
              @keyup.enter="confirmarCantidad"
            />
          </div>

          <div class="small text-muted">
            Total línea: <strong>Q {{ totalLineaTemp.toFixed(2) }}</strong>
          </div>
        </div>

        <div class="modal-box-footer">
          <button type="button" class="btn btn-secondary btn-sm" @click="cerrarModalCantidad">
            Cancelar
          </button>
          <button type="button" class="btn btn-primary btn-sm" @click="confirmarCantidad">
            Agregar al carrito
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL CLIENTE NO EXISTE -->
    <div v-if="mostrarModalCliente" class="modal-overlay" @click.self="cerrarModalCliente">
      <div class="modal-box">
        <div class="modal-box-header">
          <h5 class="mb-0">Cliente no encontrado</h5>
          <button type="button" class="btn-close" @click="cerrarModalCliente"></button>
        </div>

        <div class="modal-box-body">
          <div class="small text-muted mb-2">
            No existe el NIT <strong>{{ clienteNitTemporal || clienteNitMostrado }}</strong>.
            Ingresa los datos para crear el cliente.
          </div>

          <div class="mb-2">
            <label class="form-label mb-1 small">Nombre *</label>
            <input
              v-model.trim="clienteNombreTemporal"
              type="text"
              class="form-control form-control-sm"
              :disabled="guardando"
            />
          </div>

          <div class="mb-2">
            <label class="form-label mb-1 small">Dirección (opcional)</label>
            <input
              v-model.trim="clienteDireccionTemporal"
              type="text"
              class="form-control form-control-sm"
              :disabled="guardando"
            />
          </div>

          <div class="row">
            <div class="col-6 mb-2">
              <label class="form-label mb-1 small">Teléfono (opcional)</label>
              <input
                v-model.trim="clienteTelefonoTemporal"
                type="text"
                class="form-control form-control-sm"
                :disabled="guardando"
              />
            </div>
            <div class="col-6 mb-2">
              <label class="form-label mb-1 small">Correo (opcional)</label>
              <input
                v-model.trim="clienteCorreoTemporal"
                type="email"
                class="form-control form-control-sm"
                :disabled="guardando"
              />
            </div>
          </div>

          <div v-if="clienteModalError" class="alert alert-danger py-2 small">
            {{ clienteModalError }}
          </div>
        </div>

        <div class="modal-box-footer">
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            @click="cerrarModalCliente"
            :disabled="guardando"
          >
            Cancelar
          </button>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            @click="confirmarClienteDesdeModal"
            :disabled="guardando"
          >
            Guardar datos
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL PAGO -->
    <div v-if="mostrarModalPago" class="modal-overlay" @click.self="cerrarModalPago">
      <div class="modal-box">
        <div class="modal-box-header">
          <h5 class="mb-0">Confirmar pago</h5>
          <button type="button" class="btn-close" @click="cerrarModalPago"></button>
        </div>

        <div class="modal-box-body">
          <div class="d-flex justify-content-between mb-2 small">
            <span class="text-muted">Total a cobrar</span>
            <strong>Q {{ total.toFixed(2) }}</strong>
          </div>

          <div class="mb-2">
            <label class="form-label mb-1 small">Forma de pago</label>
            <select v-model="formaPago" class="form-select form-select-sm" :disabled="guardando">
              <option value="EFECTIVO">Efectivo</option>
              <option value="TARJETA">Tarjeta</option>
              <option value="TRANSFERENCIA">Transferencia</option>
              <option value="OTRO">Otro</option>
            </select>
          </div>

          <div v-if="formaPago === 'EFECTIVO'" class="mb-2">
            <div class="input-group input-group-sm">
              <span class="input-group-text">Monto recibido</span>
              <input
                type="number"
                min="0"
                step="0.01"
                v-model.number="montoPago"
                class="form-control form-control-sm"
                :disabled="guardando"
              />
            </div>
            <div class="mt-1 small">
              Cambio:
              <strong>Q {{ cambio >= 0 ? cambio.toFixed(2) : '---' }}</strong>
            </div>
          </div>

          <div v-if="pagoError" class="alert alert-danger py-2 small">
            {{ pagoError }}
          </div>
        </div>

        <div class="modal-box-footer">
          <button
            type="button"
            class="btn btn-secondary btn-sm"
            @click="cerrarModalPago"
            :disabled="guardando"
          >
            Volver
          </button>
          <button
            type="button"
            class="btn btn-success btn-sm"
            @click="validarPagoYGuardar"
            :disabled="guardando"
          >
            {{ guardando ? 'Guardando...' : 'Cobrar y guardar' }}
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL VENTA REALIZADA -->
    <div
      v-if="mostrarModalVentaOk && ventaOk"
      class="modal-overlay"
      @click.self="cerrarModalVentaOk"
    >
      <div class="modal-box">
        <div class="modal-box-header">
          <h5 class="mb-0">✅ Venta realizada</h5>
          <button type="button" class="btn-close" @click="cerrarModalVentaOk"></button>
        </div>

        <div class="modal-box-body">
          <div class="small">
            <div><strong>Factura:</strong> {{ ventaOk.facturaNumero || ('VENTA #' + ventaOk.id) }}</div>
            <div><strong>Total:</strong> Q {{ Number(ventaOk.total || 0).toFixed(2) }}</div>
            <div class="text-muted">
              {{ ventaOk.sucursal?.nombre ? 'Sucursal: ' + ventaOk.sucursal.nombre : '' }}
            </div>
          </div>

          <div class="alert alert-info py-2 small mt-2 mb-0">
            Puedes imprimir el ticket o descargarlo.
          </div>
        </div>

        <div class="modal-box-footer" style="gap: 8px">
          <button type="button" class="btn btn-outline-secondary btn-sm" @click="descargarTicketHtml">
            Descargar
          </button>
          <button type="button" class="btn btn-primary btn-sm" @click="imprimirTicket">
            Imprimir
          </button>
          <button type="button" class="btn btn-success btn-sm" @click="cerrarModalVentaOk">
            Listo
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

// UI state
const search = ref('');
const productos = ref([]);
const carrito = ref([]);

const isLoadingProductos = ref(false);
const productosError = ref('');

const guardando = ref(false);
const isBuscandoCliente = ref(false);
const error = ref('');
const mensaje = ref('');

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

// cliente actual
const clienteModo = ref('CF');
const clienteId = ref(null);
const clienteNit = ref('CF');
const clienteNombre = ref('Consumidor Final');
const clienteDireccion = ref('');
const clienteTelefono = ref('');
const clienteCorreo = ref('');

// cliente temporal en modal
const mostrarModalClienteSelector = ref(false);
const clienteModoTemporal = ref('CF');
const clienteIdTemporal = ref(null);
const clienteNitTemporal = ref('');
const clienteNombreTemporal = ref('');
const clienteDireccionTemporal = ref('');
const clienteTelefonoTemporal = ref('');
const clienteCorreoTemporal = ref('');
const clienteTemporalEncontrado = ref(false);

// modal crear cliente
const mostrarModalCliente = ref(false);
const clienteModalError = ref('');

// productos modal
const mostrarModalBuscarProductos = ref(false);

// pago
const formaPago = ref('EFECTIVO');
const montoPago = ref(null);
const mostrarModalPago = ref(false);
const pagoError = ref('');

// cantidad
const mostrarModalCantidad = ref(false);
const productoSeleccionado = ref(null);
const cantidadTemp = ref(1);

// venta ok
const mostrarModalVentaOk = ref(false);
const ventaOk = ref(null);

// computeds
const subtotal = computed(() =>
  carrito.value.reduce((acc, item) => acc + Number(item.precio) * Number(item.cantidad), 0)
);
const total = computed(() => subtotal.value);

const cambio = computed(() => {
  if (formaPago.value !== 'EFECTIVO') return 0;
  if (montoPago.value == null) return 0;
  return Number(montoPago.value) - total.value;
});

const totalLineaTemp = computed(() => {
  const p = productoSeleccionado.value;
  if (!p) return 0;
  return Number(cantidadTemp.value || 0) * Number(p.precioVenta || 0);
});

const clienteNitMostrado = computed(() => {
  if (clienteModo.value === 'CF') return 'CF';
  return (clienteNit.value || '').toUpperCase().trim() || '---';
});

const clienteNombreMostrado = computed(() => {
  if (clienteModo.value === 'CF') return 'Consumidor Final';
  return (clienteNombre.value || '').trim() || '---';
});

// helpers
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

const stockDisponible = (prod) => Number(prod?.stockSucursal ?? 0);

const limpiarBusquedaProductos = () => {
  search.value = '';
  productos.value = [];
  productosError.value = '';
};

const limpiarClienteTemporal = () => {
  clienteModoTemporal.value = 'CF';
  clienteIdTemporal.value = null;
  clienteNitTemporal.value = '';
  clienteNombreTemporal.value = '';
  clienteDireccionTemporal.value = '';
  clienteTelefonoTemporal.value = '';
  clienteCorreoTemporal.value = '';
  clienteTemporalEncontrado.value = false;
};

const cargarClienteTemporalDesdeActual = () => {
  clienteModoTemporal.value = clienteModo.value;
  clienteIdTemporal.value = clienteId.value;
  clienteNitTemporal.value = clienteModo.value === 'CF' ? '' : (clienteNit.value || '');
  clienteNombreTemporal.value = clienteModo.value === 'CF' ? '' : (clienteNombre.value || '');
  clienteDireccionTemporal.value = clienteDireccion.value || '';
  clienteTelefonoTemporal.value = clienteTelefono.value || '';
  clienteCorreoTemporal.value = clienteCorreo.value || '';
  clienteTemporalEncontrado.value = clienteModo.value === 'PERSONALIZADO' && !!clienteId.value;
};

const resetCliente = () => {
  clienteModo.value = 'CF';
  clienteId.value = null;
  clienteNit.value = 'CF';
  clienteNombre.value = 'Consumidor Final';
  clienteDireccion.value = '';
  clienteTelefono.value = '';
  clienteCorreo.value = '';
  mostrarModalCliente.value = false;
  clienteModalError.value = '';
};

const resetVentaUI = async () => {
  carrito.value = [];
  montoPago.value = null;
  formaPago.value = 'EFECTIVO';
  pagoError.value = '';
  error.value = '';
  mensaje.value = '';
  resetCliente();
  limpiarBusquedaProductos();
};

const cargarSucursales = async () => {
  try {
    const resp = await apiClient.get('/sucursales');
    sucursales.value = Array.isArray(resp.data) ? resp.data : resp.data?.data ?? [];
  } catch (err) {
    if (handleAuthError(err)) return;
    console.error(err);
    productosError.value = 'No se pudieron cargar sucursales.';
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
      ? 'Selecciona una sucursal para operar.'
      : 'No tienes sucursal asignada.';
    return;
  }

  productosError.value = '';
  isLoadingProductos.value = true;

  try {
    const resp = await apiClient.get('/productos', {
      params: {
        search: term || undefined,
        sucursalId: sucursalIdOperativa.value,
        limit: 60,
        offset: 0,
        includeZeroStock: 1,
      },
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
      ? 'Selecciona una sucursal para operar.'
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
  abrirModalCantidad(producto);
};

// cantidad
const abrirModalCantidad = (producto) => {
  error.value = '';
  mensaje.value = '';

  if (!puedeOperar.value) {
    error.value = esSuperAdmin.value
      ? 'Selecciona una sucursal para operar.'
      : 'No tienes sucursal asignada.';
    return;
  }

  const disponible = stockDisponible(producto);
  if (disponible <= 0) {
    error.value = 'No hay stock disponible para este producto en la sucursal.';
    return;
  }

  productoSeleccionado.value = producto;
  cantidadTemp.value = 1;
  mostrarModalCantidad.value = true;
};

const cerrarModalCantidad = () => {
  mostrarModalCantidad.value = false;
  productoSeleccionado.value = null;
  cantidadTemp.value = 1;
};

const confirmarCantidad = () => {
  if (!productoSeleccionado.value) return;

  const disponible = stockDisponible(productoSeleccionado.value);
  const cantidad = Number(cantidadTemp.value || 0);

  if (cantidad <= 0) return (error.value = 'La cantidad debe ser mayor que cero.');
  if (cantidad > disponible) return (error.value = 'Cantidad excede el stock disponible.');

  agregarAlCarrito(productoSeleccionado.value, cantidad);
  cerrarModalCantidad();
};

const agregarAlCarrito = (producto, cantidad = 1) => {
  const disponible = stockDisponible(producto);
  if (disponible <= 0) return (error.value = 'No hay stock disponible para este producto en la sucursal.');

  const existente = carrito.value.find((i) => i.producto.id === producto.id);
  const cantidadActual = existente ? existente.cantidad : 0;

  if (cantidadActual + cantidad > disponible) {
    return (error.value = 'No puedes agregar más de lo que hay en stock.');
  }

  if (existente) existente.cantidad += cantidad;
  else carrito.value.push({ producto, cantidad, precio: Number(producto.precioVenta || 0) });

  error.value = '';
};

// carrito
const cambiarCantidad = (item, nuevaCantidad) => {
  const n = Number(nuevaCantidad || 0);

  if (n <= 0) {
    carrito.value = carrito.value.filter((i) => i.producto.id !== item.producto.id);
    return;
  }

  const disponible = stockDisponible(item.producto);
  if (n > disponible) return (error.value = 'Cantidad excede el stock disponible.');

  item.cantidad = n;
  error.value = '';
};

const removerDelCarrito = (item) => {
  carrito.value = carrito.value.filter((i) => i.producto.id !== item.producto.id);
};

// cliente selector
const abrirModalClienteSelector = () => {
  clienteModalError.value = '';
  cargarClienteTemporalDesdeActual();
  mostrarModalClienteSelector.value = true;
};

const cerrarModalClienteSelector = () => {
  mostrarModalClienteSelector.value = false;
  limpiarClienteTemporal();
};

const confirmarClienteCF = () => {
  clienteModo.value = 'CF';
  clienteId.value = null;
  clienteNit.value = 'CF';
  clienteNombre.value = 'Consumidor Final';
  clienteDireccion.value = '';
  clienteTelefono.value = '';
  clienteCorreo.value = '';
  mostrarModalClienteSelector.value = false;
  limpiarClienteTemporal();
};

const buscarClientePorNitTemporal = async () => {
  error.value = '';
  mensaje.value = '';
  clienteTemporalEncontrado.value = false;
  clienteIdTemporal.value = null;

  const nitRaw = (clienteNitTemporal.value || '').trim();
  if (!nitRaw) return;

  const nit = nitRaw.toUpperCase();
  if (nit === 'CF' || nit === 'C/F') {
    clienteModoTemporal.value = 'CF';
    return;
  }

  isBuscandoCliente.value = true;
  try {
    const resp = await apiClient.get(`/clientes/nit/${encodeURIComponent(nit)}`);
    const c = resp.data;

    if (c?.id) {
      clienteIdTemporal.value = c.id;
      clienteNitTemporal.value = nit;
      clienteNombreTemporal.value = c.nombre || '';
      clienteDireccionTemporal.value = c.direccion || '';
      clienteTelefonoTemporal.value = c.telefono || '';
      clienteCorreoTemporal.value = c.correo || '';
      clienteTemporalEncontrado.value = true;
      mensaje.value = 'Cliente cargado correctamente.';
      clearAlertsSoon();
    } else {
      clienteTemporalEncontrado.value = false;
      mostrarModalCliente.value = true;
    }
  } catch (err) {
    if (handleAuthError(err)) return;
    console.error(err);
    clienteTemporalEncontrado.value = false;
    mostrarModalCliente.value = true;
  } finally {
    isBuscandoCliente.value = false;
  }
};

const confirmarClienteTemporal = async () => {
  const nit = (clienteNitTemporal.value || '').toUpperCase().trim();

  if (!nit) {
    error.value = 'Debes ingresar un NIT para buscar.';
    return;
  }

  if (!clienteTemporalEncontrado.value && !clienteNombreTemporal.value.trim()) {
    await buscarClientePorNitTemporal();
    return;
  }

  if (!clienteTemporalEncontrado.value && clienteNombreTemporal.value.trim()) {
    mostrarModalCliente.value = true;
    return;
  }

  clienteModo.value = 'PERSONALIZADO';
  clienteId.value = clienteIdTemporal.value;
  clienteNit.value = nit;
  clienteNombre.value = clienteNombreTemporal.value || '';
  clienteDireccion.value = clienteDireccionTemporal.value || '';
  clienteTelefono.value = clienteTelefonoTemporal.value || '';
  clienteCorreo.value = clienteCorreoTemporal.value || '';

  mostrarModalClienteSelector.value = false;
  limpiarClienteTemporal();
};

const cerrarModalCliente = () => {
  mostrarModalCliente.value = false;
  clienteModalError.value = '';
};

const confirmarClienteDesdeModal = () => {
  clienteModalError.value = '';
  const nit = (clienteNitTemporal.value || '').toUpperCase().trim();
  const nombre = (clienteNombreTemporal.value || '').trim();

  if (!nit) return (clienteModalError.value = 'El NIT es obligatorio.');
  if (!nombre) return (clienteModalError.value = 'El nombre es obligatorio.');

  clienteModo.value = 'PERSONALIZADO';
  clienteId.value = null;
  clienteNit.value = nit;
  clienteNombre.value = nombre;
  clienteDireccion.value = clienteDireccionTemporal.value || '';
  clienteTelefono.value = clienteTelefonoTemporal.value || '';
  clienteCorreo.value = clienteCorreoTemporal.value || '';

  clienteTemporalEncontrado.value = false;
  mostrarModalCliente.value = false;
  mostrarModalClienteSelector.value = false;

  mensaje.value = 'Datos del cliente listos.';
  clearAlertsSoon();
  limpiarClienteTemporal();
};

// pago
const abrirModalPago = () => {
  pagoError.value = '';
  error.value = '';
  mensaje.value = '';

  if (!puedeOperar.value) {
    return (error.value = esSuperAdmin.value
      ? 'Selecciona una sucursal para operar.'
      : 'No tienes sucursal asignada.');
  }

  if (carrito.value.length === 0) return (error.value = 'No hay productos en el carrito.');

  if (clienteModo.value === 'PERSONALIZADO') {
    const nit = (clienteNit.value || '').toUpperCase().trim();
    const nombre = (clienteNombre.value || '').trim();

    if (!nit) return (error.value = 'Debes ingresar el NIT del cliente.');
    if (!nombre) return (error.value = 'Debes ingresar el nombre del cliente.');
  }

  mostrarModalPago.value = true;
};

const cerrarModalPago = () => {
  mostrarModalPago.value = false;
  pagoError.value = '';
};

const validarPagoYGuardar = async () => {
  pagoError.value = '';

  if (formaPago.value === 'EFECTIVO') {
    if (montoPago.value == null || Number.isNaN(montoPago.value)) {
      return (pagoError.value = 'Debes ingresar el monto recibido en efectivo.');
    }

    if (Number(montoPago.value) < total.value) {
      return (pagoError.value = 'El monto recibido es menor al total.');
    }
  }

  await confirmarVenta();
  if (!error.value) cerrarModalPago();
};

// ticket
const cerrarModalVentaOk = async () => {
  mostrarModalVentaOk.value = false;
  ventaOk.value = null;
  await resetVentaUI();
};

const generarHtmlTicket = (venta) => {
  const suc = venta?.sucursal || {};
  const cli = venta?.cliente || null;

  const factura = venta?.facturaNumero || `FCM${suc?.id ?? ''}-${venta?.id ?? ''}`;
  const fecha = venta?.fecha ? new Date(venta.fecha).toLocaleString() : new Date().toLocaleString();

  const clienteNombre = cli?.nombre || 'Consumidor Final';
  const clienteNit = cli?.nit || 'CF';
  const clienteDir = cli?.direccion || '';
  const clienteTel = cli?.telefono || '';

  const detalles = Array.isArray(venta?.detalles) ? venta.detalles : [];
  const totalVenta = Number(venta?.total || 0).toFixed(2);

  const filas = detalles
    .map((d) => {
      const nombre = d?.producto?.nombre || 'Producto';
      const cant = Number(d?.cantidad || 0);
      const precio = Number(d?.precio || 0);
      const desc = Number(d?.descuento || 0);
      const sub = cant * precio - desc;

      return `
        <tr>
          <td style="padding:6px 0;">${nombre}</td>
          <td style="text-align:right; padding:6px 0;">${cant}</td>
          <td style="text-align:right; padding:6px 0;">Q ${precio.toFixed(2)}</td>
          <td style="text-align:right; padding:6px 0;">Q ${sub.toFixed(2)}</td>
        </tr>
      `;
    })
    .join('');

  return `
  <!doctype html>
  <html>
    <head>
      <meta charset="utf-8" />
      <title>${factura}</title>
      <style>
        body{font-family: Arial, sans-serif; margin: 0; padding: 18px; color:#111;}
        .box{max-width: 360px; margin: 0 auto;}
        .center{text-align:center;}
        .muted{color:#666; font-size:12px;}
        h2{margin:0 0 6px 0; font-size:18px;}
        hr{border:none; border-top:1px dashed #aaa; margin:10px 0;}
        table{width:100%; border-collapse:collapse; font-size:12px;}
        .tot{font-size:14px; font-weight:bold;}
        @media print{
          body{padding:0;}
          .box{max-width:none; width:80mm; padding:10px;}
        }
      </style>
    </head>
    <body>
      <div class="box">
        <div class="center">
          <h2>${(suc?.nombre || 'Sucursal').toString()}</h2>
          <div class="muted">${(suc?.direccion || '').toString()}</div>
          <div class="muted">${suc?.telefono ? `Tel: ${suc.telefono}` : ''}</div>
          <div class="muted">${suc?.nit ? `NIT: ${suc.nit}` : ''}</div>
        </div>

        <hr/>

        <div><strong>Factura:</strong> ${factura}</div>
        <div class="muted"><strong>Fecha:</strong> ${fecha}</div>
        <div class="muted"><strong>Pago:</strong> ${venta?.formaPago || ''}</div>

        <hr/>

        <div><strong>Cliente:</strong> ${clienteNombre}</div>
        <div class="muted"><strong>NIT:</strong> ${clienteNit}</div>
        ${clienteDir ? `<div class="muted"><strong>Dir:</strong> ${clienteDir}</div>` : ''}
        ${clienteTel ? `<div class="muted"><strong>Tel:</strong> ${clienteTel}</div>` : ''}

        <hr/>

        <table>
          <thead>
            <tr>
              <th style="text-align:left;">Producto</th>
              <th style="text-align:right;">Cant</th>
              <th style="text-align:right;">Precio</th>
              <th style="text-align:right;">Sub</th>
            </tr>
          </thead>
          <tbody>
            ${filas || `<tr><td colspan="4" class="muted">Sin detalles</td></tr>`}
          </tbody>
        </table>

        <hr/>

        <div class="tot" style="display:flex; justify-content:space-between;">
          <span>TOTAL</span>
          <span>Q ${totalVenta}</span>
        </div>

        <div class="center muted" style="margin-top:12px;">
          Gracias por su compra
        </div>
      </div>
    </body>
  </html>
  `;
};

const imprimirTicket = () => {
  if (!ventaOk.value) return;
  const html = generarHtmlTicket(ventaOk.value);

  const w = window.open('', '_blank', 'width=420,height=700');
  if (!w) {
    error.value = 'El navegador bloqueó la ventana emergente. Permite popups para imprimir.';
    return;
  }

  w.document.open();
  w.document.write(html);
  w.document.close();
  w.focus();
  w.onload = () => w.print();
};

const descargarTicketHtml = () => {
  if (!ventaOk.value) return;
  const html = generarHtmlTicket(ventaOk.value);
  const factura = ventaOk.value?.facturaNumero || `venta_${ventaOk.value?.id || 'ticket'}`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `${factura}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
};

// confirmar venta
const confirmarVenta = async () => {
  if (guardando.value) return;

  if (!puedeOperar.value) {
    return (error.value = esSuperAdmin.value
      ? 'Selecciona una sucursal para operar.'
      : 'No tienes sucursal asignada.');
  }

  if (carrito.value.length === 0) return (error.value = 'No hay productos en el carrito.');

  error.value = '';
  mensaje.value = '';

  if (formaPago.value === 'EFECTIVO') {
    if (montoPago.value == null || Number.isNaN(montoPago.value)) {
      return (error.value = 'Debes ingresar el monto recibido en efectivo.');
    }
    if (Number(montoPago.value) < total.value) {
      return (error.value = 'El monto recibido es menor al total de la venta.');
    }
  }

  let clienteIdParaVenta = undefined;
  let clienteNombreParaVenta = 'Consumidor Final';
  let clienteNitParaVenta = 'CF';

  if (clienteModo.value === 'PERSONALIZADO') {
    const nit = (clienteNit.value || '').toUpperCase().trim();
    const nombre = (clienteNombre.value || '').trim();

    if (!nit) return (error.value = 'Debes ingresar el NIT del cliente.');
    if (!nombre) return (error.value = 'Debes ingresar el nombre del cliente.');

    if (!clienteId.value) {
      try {
        const payloadCliente = {
          nombre,
          nit,
          direccion: clienteDireccion.value || undefined,
          telefono: clienteTelefono.value || undefined,
          correo: clienteCorreo.value || undefined,
        };
        const resp = await apiClient.post('/clientes', payloadCliente);
        clienteId.value = resp.data?.id;
      } catch (err) {
        if (handleAuthError(err)) return;
        console.error(err);
        return (error.value = err?.response?.data?.message || 'Error creando el cliente. Revisa los datos del NIT.');
      }
    }

    clienteIdParaVenta = clienteId.value;
    clienteNombreParaVenta = nombre;
    clienteNitParaVenta = nit;
  }

  guardando.value = true;
  try {
    const detalles = carrito.value.map((item) => ({
      productoId: item.producto.id,
      cantidad: item.cantidad,
      precio: item.precio,
      descuento: 0,
    }));

    const payload = {
      fecha: new Date().toISOString(),
      formaPago: formaPago.value,
      clienteId: clienteIdParaVenta,
      clienteNombre: clienteNombreParaVenta,
      clienteNit: clienteNitParaVenta,
      detalles,
    };

    const respVenta = await apiClient.post('/ventas', payload);

    ventaOk.value = respVenta.data;
    mostrarModalVentaOk.value = true;

    carrito.value = [];
    montoPago.value = null;
    resetCliente();

    mensaje.value = 'Venta registrada correctamente.';
    clearAlertsSoon();
  } catch (err) {
    if (handleAuthError(err)) return;
    console.error(err);
    error.value = err?.response?.data?.message || 'Error registrando la venta (revisa stock y datos).';
  } finally {
    guardando.value = false;
  }
};

watch(search, () => {
  if (mostrarModalBuscarProductos.value) {
    buscarProductos(false);
  }
});

watch(sucursalIdSeleccionada, () => {
  carrito.value = [];
  limpiarBusquedaProductos();
});

watch(clienteModoTemporal, (nuevo) => {
  if (nuevo === 'CF') {
    clienteIdTemporal.value = null;
    clienteNitTemporal.value = '';
    clienteNombreTemporal.value = '';
    clienteDireccionTemporal.value = '';
    clienteTelefonoTemporal.value = '';
    clienteCorreoTemporal.value = '';
    clienteTemporalEncontrado.value = false;
  }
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
  grid-template-columns: minmax(0, 1fr) auto auto;
  gap: 10px;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
}

.cart-item__name {
  font-size: 13px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
}

.cart-item__meta,
.cart-item__stock {
  font-size: 11px;
  line-height: 1.2;
}

.cart-item__actions {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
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

.modal-box-lg {
  max-width: 760px;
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
</style>