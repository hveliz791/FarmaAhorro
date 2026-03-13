<template>
  <div class="page-header">
    <div class="page-header__content">
      <div class="page-header__badge"></div>
      <h1 class="page-title">{{ title }}</h1>
    </div>

    <div v-if="$slots.actions" class="page-header__actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
})
</script>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 14px;
  min-height: 52px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.14);
  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.05);
}

.page-header__content {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.page-header__badge {
  width: 7px;
  height: 28px;
  border-radius: 999px;
  background: linear-gradient(180deg, #2563eb, #4f46e5);
  flex-shrink: 0;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 800;
  line-height: 1.1;
  color: #0f172a;
  letter-spacing: -0.01em;
}

.page-header__actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 768px) {
  .page-header {
    padding: 10px 12px;
    min-height: 48px;
    border-radius: 12px;
  }

  .page-title {
    font-size: 18px;
  }

  .page-header__badge {
    width: 6px;
    height: 24px;
  }
}
</style>