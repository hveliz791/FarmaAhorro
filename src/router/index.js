import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../stores/auth';

import LoginView from '../views/auth/LoginView.vue';
import CategoriasView from '../views/categoria/CategoriasView.vue';
import ComprasView from '../views/compras/ComprasView.vue';
import DashboardGlobal from '../views/global/DashboardGlobal.vue';
import KardexView from '../views/Kardex/KardexView.vue';
import PosVentaView from '../views/pos/PosVentaView.vue';
import PosComprasView from '../views/poscompras/PosComprasView.vue';
import ProductosView from '../views/producto/ProductosView.vue';
import DashboardSucursal from '../views/reportes/DashboardSucursal.vue';
import SucursalesView from '../views/sucursales/SucursalesView.vue';
import TransferenciasView from '../views/transferencia/TransferenciasView.vue';
import UsersAdminView from '../views/users/UsersAdminView.vue';
import VentasView from '../views/ventas/VentasView.vue';
import AuditoriaView from '../views/auditoria/AuditoriaView.vue';

const routes = [
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { public: true },
  },

  {
    path: '/pos',
    name: 'pos',
    component: PosVentaView,
    meta: { requiresAuth: true, roles: ['SUPER_ADMIN', 'ADMIN', 'VENTAS', 'SYSTEM_OWNER'] },
  },

  {
    path: '/compras',
    name: 'compras',
    component: ComprasView,
    meta: { requiresAuth: true, roles: ['SUPER_ADMIN', 'ADMIN', 'COMPRAS', 'SYSTEM_OWNER'] },
  },

  {
    path: '/kardex',
    name: 'kardex',
    component: KardexView,
    meta: { requiresAuth: true, roles: ['SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER'] },
  },

  {
    path: '/ventas',
    name: 'ventas',
    component: VentasView,
    meta: { requiresAuth: true, roles: ['SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER'] },
  },

  {
    path: '/poscompras',
    name: 'posCompras',
    component: PosComprasView,
    meta: { requiresAuth: true, roles: ['SUPER_ADMIN', 'ADMIN', 'COMPRAS', 'SYSTEM_OWNER'] },
  },

  {
    path: '/users',
    name: 'Usuarios',
    component: UsersAdminView,
    meta: { requiresAuth: true, roles: ['SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER'] },
  },

  {
    path: '/categoria',
    name: 'Categoria',
    component: CategoriasView,
    meta: { requiresAuth: true, roles: ['SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER'] },
  },

  {
    path: '/producto',
    name: 'Producto',
    component: ProductosView,
    meta: { requiresAuth: true, roles: ['SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER'] },
  },

  {
    path: '/transferencia',
    name: 'Transferencia',
    component: TransferenciasView,
    meta: { requiresAuth: true, roles: ['SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER'] },
  },

  {
    path: '/reportes',
    name: 'reportes',
    component: DashboardSucursal,
    meta: { requiresAuth: true, roles: ['BODEGA', 'ADMIN', 'SYSTEM_OWNER'] },
  },

  {
    path: '/global',
    name: 'global',
    component: DashboardGlobal,
    meta: { requiresAuth: true, roles: ['SUPER_ADMIN', 'SYSTEM_OWNER'] },
  },

  {
    path: '/sucursales',
    name: 'sucursales',
    component: SucursalesView,
    meta: { requiresAuth: true, roles: ['SUPER_ADMIN', 'SYSTEM_OWNER'] },
  },

  {
    path: '/auditoria',
    name: 'auditoria',
    component: AuditoriaView,
    meta: { requiresAuth: true, roles: ['SUPER_ADMIN', 'ADMIN', 'SYSTEM_OWNER'] },
  },

  // default
  { path: '/:pathMatch(.*)*', redirect: '/login' },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

function defaultRouteByRole(role) {
  switch (role) {
    case 'VENTAS':
      return { name: 'pos' };
    case 'COMPRAS':
      return { name: 'compras' };
    case 'ADMIN':
    case 'SUPER_ADMIN':
    case 'SYSTEM_OWNER':
      return { name: 'pos' };
    default:
      return { name: 'login' };
  }
}

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();

  // cargar sesión al refrescar
  if (!authStore.user && localStorage.getItem('access_token')) {
    authStore.loadUserFromStorage();
  }

  const isPublic = !!to.meta.public;
  const requiresAuth = !!to.meta.requiresAuth;
  const requiredRoles = to.meta.roles || [];

  // Ruta pública
  if (isPublic) {
    if (authStore.isAuthenticated && to.name === 'login') {
      return next({ name: 'pos' });
    }
    return next();
  }

  // Requiere auth y no hay sesión
  if (requiresAuth && !authStore.isAuthenticated) {
    return next({ name: 'login' });
  }

  // Si no pide roles, solo requiere sesión
  if (!requiredRoles.length) {
    return next();
  }

  const user = authStore.user;
  if (!user) {
    return next({ name: 'login' });
  }

  // ✅ SUPER_ADMIN y SYSTEM_OWNER pasan todo
  if (user.rol === 'SUPER_ADMIN' || user.rol === 'SYSTEM_OWNER') {
    return next();
  }

  // Validación por roles
  if (!requiredRoles.includes(user.rol)) {
    const fallback = defaultRouteByRole(user.rol);

    // evita loop infinito
    if (fallback.name === to.name) return next(false);

    return next(fallback);
  }

  return next();
});

export default router;