<template>
  <div class="app-shell">
    <AppSidebar
      v-if="mostrarLayout"
      :mobileOpen="mobileOpen"
      @close-sidebar="mobileOpen = false"
    />

    <main :class="mostrarLayout ? 'main-content' : 'main-content-full'">
      <header v-if="mostrarLayout" class="topbar-mobile d-md-none">
        <div class="topbar-mobile__left">
          <button class="menu-btn" @click="mobileOpen = true">
            <i class="bi bi-list"></i>
          </button>
          <div class="topbar-mobile__brand">
            <span class="topbar-mobile__title">Sistema de Ventas</span>
            <small class="topbar-mobile__subtitle">Panel administrativo</small>
          </div>
        </div>
      </header>

      <div :class="mostrarLayout ? 'page-container' : 'page-container-full'">
        <router-view />
      </div>
    </main>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppSidebar from './components/AppSidebar.vue'

const mobileOpen = ref(false)
const route = useRoute()

const mostrarLayout = computed(() => route.name !== 'login')

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false
  }
)
</script>

<style>
:root {
  --sidebar-width: 270px;
  --app-bg: #f4f7fb;
  --surface: rgba(255, 255, 255, 0.72);
  --surface-strong: #ffffff;
  --text-main: #111827;
  --text-muted: #6b7280;
  --border-soft: rgba(148, 163, 184, 0.18);
  --shadow-soft: 0 10px 30px rgba(15, 23, 42, 0.08);
  --shadow-light: 0 6px 18px rgba(15, 23, 42, 0.06);
}

* {
  box-sizing: border-box;
}

html,
body,
#app {
  min-height: 100%;
  margin: 0;
}

body {
  font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background:
    radial-gradient(circle at top left, rgba(59, 130, 246, 0.08), transparent 22%),
    radial-gradient(circle at bottom right, rgba(99, 102, 241, 0.08), transparent 24%),
    var(--app-bg);
  color: var(--text-main);
}

.app-shell {
  min-height: 100vh;
}

.main-content {
  margin-left: var(--sidebar-width);
  min-height: 100vh;
  padding: 24px;
  transition: margin-left 0.25s ease, padding 0.25s ease;
}

.main-content-full {
  min-height: 100vh;
  padding: 0;
}

.page-container {
  max-width: 1440px;
  margin: 0 auto;
}

.page-container-full {
  min-height: 100vh;
}

.topbar-mobile {
  display: none;
}

.menu-btn {
  width: 42px;
  height: 42px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, #111827, #1f2937);
  color: white;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-light);
  font-size: 18px;
}

.topbar-mobile__left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.topbar-mobile__brand {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}

.topbar-mobile__title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-main);
}

.topbar-mobile__subtitle {
  font-size: 12px;
  color: var(--text-muted);
}

@media (max-width: 992px) {
  .main-content {
    margin-left: 0;
    padding: 18px;
  }
}

@media (max-width: 768px) {
  .main-content {
    padding: 14px;
  }

  .topbar-mobile {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    padding: 12px 14px;
    border: 1px solid var(--border-soft);
    border-radius: 18px;
    background: var(--surface);
    backdrop-filter: blur(12px);
    box-shadow: var(--shadow-soft);
  }
}
</style>