<template>
  <div>
    <div
      v-if="mobileOpen"
      class="sidebar-overlay"
      @click="$emit('close-sidebar')"
    ></div>

    <aside
      class="sidebar"
      :class="{ 'sidebar-mobile-open': mobileOpen }"
    >
      <!-- Header -->
      <div class="sidebar-header">
        <RouterLink class="brand-link" :to="homePath">
          <div class="brand-icon">
            <i class="bi bi-grid-1x2-fill"></i>
          </div>
          <div class="brand-text">
            <span class="brand-title">Sistema de Ventas</span>
            <small class="brand-subtitle">Gestión comercial</small>
          </div>
        </RouterLink>

        <button
          class="close-btn d-md-none"
          @click="$emit('close-sidebar')"
        >
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <!-- Menu -->
      <div class="sidebar-body" v-if="authStore.isAuthenticated">
        <ul class="nav flex-column sidebar-nav">
          <!-- VENTAS -->
          <li class="menu-title">Ventas</li>

          <li class="nav-item">
            <RouterLink
              to="/pos"
              class="nav-link"
              :class="{ active: route.name === 'pos' }"
              @click="closeSidebarOnMobile"
            >
              <i class="bi bi-shop"></i>
              <span>POS</span>
            </RouterLink>
          </li>

          <li
            class="nav-item"
            v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')"
          >
            <RouterLink
              to="/ventas"
              class="nav-link"
              :class="{ active: route.name === 'ventas' }"
              @click="closeSidebarOnMobile"
            >
              <i class="bi bi-receipt"></i>
              <span>Ventas</span>
            </RouterLink>
          </li>

          <!-- COMPRAS -->
          <li class="menu-title">Compras</li>

          <li
            class="nav-item"
            v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'COMPRAS', 'SYSTEM_OWNER')"
          >
            <RouterLink
              to="/compras"
              class="nav-link"
              :class="{ active: route.name === 'compras' }"
              @click="closeSidebarOnMobile"
            >
              <i class="bi bi-cart-check"></i>
              <span>Compras</span>
            </RouterLink>
          </li>

          <li
            class="nav-item"
            v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'COMPRAS', 'SYSTEM_OWNER')"
          >
            <RouterLink
              to="/poscompras"
              class="nav-link"
              :class="{ active: route.name === 'posCompras' }"
              @click="closeSidebarOnMobile"
            >
              <i class="bi bi-cart-plus"></i>
              <span>POS Compras</span>
            </RouterLink>
          </li>

          <!-- INVENTARIO -->
          <li class="menu-title collapsible" @click="inventarioOpen = !inventarioOpen">
            <span>Inventario</span>
            <i class="bi ms-auto" :class="inventarioOpen ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
          </li>

          <template v-if="inventarioOpen">
            <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
              <RouterLink
                to="/producto"
                class="nav-link"
                :class="{ active: route.name === 'Producto' }"
                @click="closeSidebarOnMobile"
              >
                <i class="bi bi-box"></i>
                <span>Producto</span>
              </RouterLink>
            </li>

            <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
              <RouterLink
                to="/categoria"
                class="nav-link"
                :class="{ active: route.name === 'Categoria' }"
                @click="closeSidebarOnMobile"
              >
                <i class="bi bi-tags"></i>
                <span>Categoría</span>
              </RouterLink>
            </li>

            <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
              <RouterLink
                to="/kardex"
                class="nav-link"
                :class="{ active: route.name === 'kardex' }"
                @click="closeSidebarOnMobile"
              >
                <i class="bi bi-journal-text"></i>
                <span>Kardex</span>
              </RouterLink>
            </li>

            <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
              <RouterLink
                to="/transferencia"
                class="nav-link"
                :class="{ active: route.name === 'Transferencia' }"
                @click="closeSidebarOnMobile"
              >
                <i class="bi bi-arrow-left-right"></i>
                <span>Transferencia</span>
              </RouterLink>
            </li>
          </template>

          <!-- ADMINISTRACIÓN -->
          <li class="menu-title collapsible" @click="administracionOpen = !administracionOpen">
            <span>Administración</span>
            <i class="bi ms-auto" :class="administracionOpen ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
          </li>

          <template v-if="administracionOpen">
            <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
              <RouterLink
                to="/users"
                class="nav-link"
                :class="{ active: route.name === 'Usuarios' }"
                @click="closeSidebarOnMobile"
              >
                <i class="bi bi-people"></i>
                <span>Usuarios</span>
              </RouterLink>
            </li>

            <li class="nav-item" v-if="authStore.hasRole('SYSTEM_OWNER')">
              <RouterLink
                to="/sucursales"
                class="nav-link"
                :class="{ active: route.name === 'sucursales' }"
                @click="closeSidebarOnMobile"
              >
                <i class="bi bi-building"></i>
                <span>Sucursales</span>
              </RouterLink>
            </li>

            <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
              <RouterLink
                to="/auditoria"
                class="nav-link"
                :class="{ active: route.name === 'auditoria' }"
                @click="closeSidebarOnMobile"
              >
                <i class="bi bi-shield-check"></i>
                <span>Auditoría</span>
              </RouterLink>
            </li>
          </template>

          <!-- REPORTES -->
          <li class="menu-title collapsible" @click="reportesOpen = !reportesOpen">
            <span>Reportes</span>
            <i class="bi ms-auto" :class="reportesOpen ? 'bi-chevron-down' : 'bi-chevron-right'"></i>
          </li>

          <template v-if="reportesOpen">
            <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
              <RouterLink
                to="/reportes"
                class="nav-link"
                :class="{ active: route.name === 'reportes' }"
                @click="closeSidebarOnMobile"
              >
                <i class="bi bi-bar-chart"></i>
                <span>Reportes</span>
              </RouterLink>
            </li>

            <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'SYSTEM_OWNER')">
              <RouterLink
                to="/global"
                class="nav-link"
                :class="{ active: route.name === 'global' }"
                @click="closeSidebarOnMobile"
              >
                <i class="bi bi-globe"></i>
                <span>Global</span>
              </RouterLink>
            </li>
          </template>
        </ul>
      </div>

      <!-- Footer user -->
      <div class="sidebar-footer" v-if="authStore.isAuthenticated && authStore.user">
        <div class="user-card">
          <div class="user-avatar">
            {{ authStore.user.nombre?.charAt(0)?.toUpperCase() }}
          </div>

          <div class="user-info">
            <div class="user-name">{{ authStore.user.nombre }}</div>
            <div class="user-role">{{ authStore.user.rol }}</div>
            <div v-if="authStore.user.sucursalId !== null" class="user-branch">
              Sucursal ID: {{ authStore.user.sucursalId }}
            </div>
          </div>
        </div>

        <button class="logout-btn" @click="logout">
          <i class="bi bi-box-arrow-right me-2"></i>
          Salir
        </button>
      </div>

      <div v-else class="sidebar-footer">
        <RouterLink class="login-btn" to="/login">
          Iniciar sesión
        </RouterLink>
      </div>
    </aside>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

defineProps({
  mobileOpen: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['close-sidebar'])

const inventarioOpen = ref(localStorage.getItem('sb-inventario') !== '0')
const administracionOpen = ref(localStorage.getItem('sb-administracion') !== '0')
const reportesOpen = ref(localStorage.getItem('sb-reportes') !== '0')

watch(inventarioOpen, (val) => {
  localStorage.setItem('sb-inventario', val ? '1' : '0')
})

watch(administracionOpen, (val) => {
  localStorage.setItem('sb-administracion', val ? '1' : '0')
})

watch(reportesOpen, (val) => {
  localStorage.setItem('sb-reportes', val ? '1' : '0')
})

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const closeSidebarOnMobile = () => {
  if (window.innerWidth <= 768) {
    emit('close-sidebar')
  }
}

const homePath = computed(() => {
  const rol = authStore.user?.rol

  if (rol === 'COMPRAS') return '/compras'
  if (rol === 'BODEGA') return '/reportes'

  return '/pos'
})

const logout = () => {
  authStore.logout()
  router.push({ name: 'login' })
}
</script>

<style scoped>
.sidebar {
  width: 270px;
  height: 100vh;
  position: fixed;
  inset: 0 auto 0 0;
  display: flex;
  flex-direction: column;
  z-index: 1000;
  color: #e5e7eb;
  background:
    linear-gradient(180deg, rgba(15, 23, 42, 0.98) 0%, rgba(17, 24, 39, 0.98) 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 10px 0 30px rgba(2, 6, 23, 0.22);
  overflow: hidden;
}

.sidebar-header {
  min-height: 76px;
  padding: 16px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: white;
  min-width: 0;
}

.brand-icon {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  color: white;
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.35);
  flex-shrink: 0;
}

.brand-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.brand-title {
  font-size: 15px;
  font-weight: 700;
  color: #f9fafb;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.brand-subtitle {
  font-size: 12px;
  color: #94a3b8;
}

.close-btn {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: transparent;
  color: #f9fafb;
}

.sidebar-body {
  flex: 1;
  overflow-y: auto;
  padding: 10px 10px 16px;
}

.sidebar-nav {
  gap: 2px;
}

.menu-title {
  list-style: none;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11px;
  text-transform: uppercase;
  color: #94a3b8;
  margin-top: 18px;
  margin-bottom: 8px;
  padding: 0 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.collapsible {
  cursor: pointer;
  user-select: none;
}

.nav-item {
  list-style: none;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 12px;
  border-radius: 14px;
  margin-bottom: 4px;
  padding: 11px 12px;
  color: #dbe4f0 !important;
  text-decoration: none;
  transition: all 0.22s ease;
  font-weight: 500;
}

.nav-link i {
  width: 18px;
  text-align: center;
  font-size: 15px;
  opacity: 0.95;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.07);
  color: #ffffff !important;
  transform: translateX(2px);
}

.nav-link.active {
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  color: #ffffff !important;
  box-shadow: 0 10px 20px rgba(37, 99, 235, 0.25);
}

.sidebar-footer {
  padding: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.02);
}

.user-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.05);
  margin-bottom: 12px;
}

.user-avatar {
  width: 42px;
  height: 42px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0ea5e9, #2563eb);
  color: white;
  font-weight: 700;
  flex-shrink: 0;
}

.user-info {
  min-width: 0;
}

.user-name {
  font-size: 14px;
  font-weight: 700;
  color: #f9fafb;
  line-height: 1.2;
}

.user-role,
.user-branch {
  font-size: 12px;
  color: #94a3b8;
  margin-top: 2px;
}

.logout-btn,
.login-btn {
  width: 100%;
  border: none;
  border-radius: 14px;
  padding: 11px 14px;
  font-weight: 600;
  transition: 0.2s ease;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.logout-btn {
  background: rgba(239, 68, 68, 0.12);
  color: #fecaca;
  border: 1px solid rgba(239, 68, 68, 0.25);
}

.logout-btn:hover {
  background: rgba(239, 68, 68, 0.18);
}

.login-btn {
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  color: white;
}

.login-btn:hover {
  opacity: 0.95;
}

.sidebar-overlay {
  display: none;
}

@media (max-width: 992px) {
  .sidebar {
    transform: translateX(-100%);
    transition: transform 0.28s ease;
  }

  .sidebar.sidebar-mobile-open {
    transform: translateX(0);
  }

  .sidebar-overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.52);
    backdrop-filter: blur(2px);
    z-index: 999;
  }
}

@media (max-width: 576px) {
  .sidebar {
    width: 88%;
    max-width: 320px;
  }
}
</style>