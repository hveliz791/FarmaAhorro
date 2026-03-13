<template>
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light">
    <div class="card shadow-sm" style="width: 100%; max-width: 400px;">
      <div class="card-body">
        <h5 class="card-title mb-1">Sistema de Ventas e Inventario</h5>
        <p class="text-muted small mb-4">Inicia sesión para continuar</p>

        <form @submit.prevent="onSubmit">
          <div class="mb-3">
            <label class="form-label">Correo</label>
            <input v-model="email" type="text" required class="form-control" />
          </div>

          <div class="mb-3">
            <label class="form-label">Contraseña</label>
            <input v-model="password" type="password" required class="form-control" />
          </div>

          <button type="submit" class="btn btn-primary w-100" :disabled="loading">
            {{ loading ? 'Ingresando...' : 'Ingresar' }}
          </button>

          <div v-if="error" class="alert alert-danger mt-3 py-2 small">
            {{ error }}
          </div>
        </form>
      </div>
    </div>
  </div>
  
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';

const router = useRouter();
const authStore = useAuthStore();

const email = ref('');
const password = ref('');
const loading = ref(false);
const error = ref('');

const onSubmit = async () => {
  error.value = '';
  loading.value = true;

  try {
    await authStore.login(email.value, password.value);
console.log('USER LOGUEADO:', authStore.user);
router.push({ name: 'pos' });

    const rol = authStore.user?.rol;

    // ✅ Redirección por rol (evita que COMPRAS caiga al POS si no debe)
    if (rol === 'COMPRAS') return router.push('/compras');
    if (rol === 'BODEGA') return router.push('/reportes');

    // ADMIN / SUPER_ADMIN / SYSTEM_OWNER / VENTAS → POS
    return router.push('/pos');
  } catch (err) {
    console.error(err);
    error.value = 'Credenciales inválidas o error en el servidor';
  } finally {
    loading.value = false;
  }
};
</script>