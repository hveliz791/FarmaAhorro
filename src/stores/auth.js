import { defineStore } from 'pinia';
import apiClient from '../api/client';

function decodeJwt(token) {
  try {
    const payload = token.split('.')[1];
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(normalized)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null,
    token: localStorage.getItem('access_token') || null,
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
  },

  actions: {
    async login(email, password) {
      const resp = await apiClient.post('/auth/login', { email, password });

      // ✅ soporta varias formas
      const token =
        resp.data?.access_token ||
        resp.data?.token ||
        resp.data?.accessToken ||
        resp.data?.jwt;

      let user =
        resp.data?.user ||
        resp.data?.usuario ||
        resp.data?.data?.user ||
        null;

      // ✅ si el backend NO manda user, lo armamos del JWT
      if (!user && token) {
        const payload = decodeJwt(token);
        if (payload) {
          user = {
            id: payload.sub ?? payload.userId ?? null,
            email: payload.email ?? null,
            rol: payload.rol ?? null,
            sucursalId: payload.sucursalId ?? null,
            nombre: payload.nombre ?? 'SYSTEM', // por si no viene
          };
        }
      }

      if (!token) {
        throw new Error('Login inválido: no viene token en la respuesta.');
      }

      this.token = token;
      this.user = user;

      localStorage.setItem('access_token', token);
      localStorage.setItem('user', JSON.stringify(user));

      apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;

      // ✅ debug útil (puedes quitarlo luego)
      console.log('AUTH STORE LOGIN resp.data:', resp.data);
      console.log('AUTH STORE token:', token);
      console.log('AUTH STORE user:', user);
    },

    loadUserFromStorage() {
      const token = localStorage.getItem('access_token');
      const userStr = localStorage.getItem('user');

      if (token && userStr) {
        this.token = token;
        this.user = JSON.parse(userStr);
        apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
      } else {
        this.token = null;
        this.user = null;
        delete apiClient.defaults.headers.common.Authorization;
      }
    },

    logout() {
      this.token = null;
      this.user = null;
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      delete apiClient.defaults.headers.common.Authorization;
    },

    hasRole(...roles) {
      const role = (this.user?.rol || '').trim();
      return !!role && roles.includes(role);
    },
  },
});