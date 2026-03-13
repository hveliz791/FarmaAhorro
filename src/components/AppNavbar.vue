<template>
  <nav class="navbar navbar-expand-lg navbar-dark bg-dark px-3">
    <div class="container-fluid">
      <!-- Marca / título -->
      <RouterLink class="navbar-brand" :to="homePath">
        Sistema de Ventas
      </RouterLink>

      <!-- Botón toggle para móviles -->
      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#mainNavbar"
        aria-controls="mainNavbar"
        aria-expanded="false"
        aria-label="Toggle navigation"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" id="mainNavbar">
        <!-- Menú izquierda -->
        <ul class="navbar-nav me-auto mb-2 mb-lg-0" v-if="authStore.isAuthenticated">
          <li class="nav-item">
            <RouterLink
              to="/pos"
              class="nav-link"
              :class="{ active: route.name === 'pos' }"
            >
              POS
            </RouterLink>
          </li>

          <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
            <RouterLink
              to="/ventas"
              class="nav-link"
              :class="{ active: route.name === 'ventas' }"
            >
              Ventas
            </RouterLink>
          </li>

          <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'COMPRAS', 'SYSTEM_OWNER')">
            <RouterLink
              to="/compras"
              class="nav-link"
              :class="{ active: route.name === 'compras' }"
            >
              Compras
            </RouterLink>
          </li>

          <!-- ✅ AQUÍ ESTABA EL DETALLE: faltaba SYSTEM_OWNER -->
          <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
            <RouterLink
              to="/kardex"
              class="nav-link"
              :class="{ active: route.name === 'kardex' }"
            >
              Kardex
            </RouterLink>
          </li>

          <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'COMPRAS', 'SYSTEM_OWNER')">
            <RouterLink
              to="/poscompras"
              class="nav-link"
              :class="{ active: route.name === 'posCompras' }"
            >
              POS Compras
            </RouterLink>
          </li>

          <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
            <RouterLink
              to="/users"
              class="nav-link"
              :class="{ active: route.name === 'Usuarios' }"
            >
              Usuarios
            </RouterLink>
          </li>

          <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
            <RouterLink
              to="/categoria"
              class="nav-link"
              :class="{ active: route.name === 'Categoria' }"
            >
              Categoria
            </RouterLink>
          </li>

          <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
            <RouterLink
              to="/producto"
              class="nav-link"
              :class="{ active: route.name === 'Producto' }"
            >
              Producto
            </RouterLink>
          </li>

          <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
            <RouterLink
              to="/transferencia"
              class="nav-link"
              :class="{ active: route.name === 'Transferencia' }"
            >
              Transferencia
            </RouterLink>
          </li>

          <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
            <RouterLink
              to="/reportes"
              class="nav-link"
              :class="{ active: route.name === 'reportes' }"
            >
              Reportes
            </RouterLink>
          </li>

          <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'SYSTEM_OWNER')">
            <RouterLink
              to="/global"
              class="nav-link"
              :class="{ active: route.name === 'global' }"
            >
              Global
            </RouterLink>
          </li>

          <li class="nav-item" v-if="authStore.hasRole('SYSTEM_OWNER')">
            <RouterLink
              to="/sucursales"
              class="nav-link"
              :class="{ active: route.name === 'sucursales' }"
            >
              Sucursales
            </RouterLink>
          </li>

          <li class="nav-item" v-if="authStore.hasRole('SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER')">
            <RouterLink
              to="/auditoria"
              class="nav-link"
              :class="{ active: route.name === 'auditoria' }"
            >
              Auditoría
            </RouterLink>
          </li>
        </ul>

        <!-- Info de usuario + botón salir -->
        <div class="d-flex align-items-center" v-if="authStore.isAuthenticated && authStore.user">
          <div class="text-white small me-3 text-end">
            <div>{{ authStore.user.nombre }} ({{ authStore.user.rol }})</div>
            <div v-if="authStore.user.sucursalId !== null">
              Sucursal ID: {{ authStore.user.sucursalId }}
            </div>
          </div>
          <button class="btn btn-outline-light btn-sm" @click="logout">
            Salir
          </button>
        </div>

        <!-- Si no está autenticado -->
        <div v-else class="ms-auto">
          <RouterLink class="btn btn-outline-light btn-sm" to="/login">
            Iniciar sesión
          </RouterLink>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

const homePath = computed(() => {
  const rol = authStore.user?.rol;

  // manda a una ruta que sí tenga permiso el rol
  if (rol === 'COMPRAS') return '/compras';
  if (rol === 'BODEGA') return '/reportes';

  // ADMIN / SUPER_ADMIN / SYSTEM_OWNER / VENTAS → POS
  return '/pos';
});

const logout = () => {
  authStore.logout();
  router.push({ name: 'login' });
};
</script>