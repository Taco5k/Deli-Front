<script setup lang="ts">
const { toasts } = useToast()
</script>

<template>
  <div class="toasts" role="status" aria-live="polite">
    <p v-for="t in toasts" :key="t.id" class="toast" :class="t.kind">{{ t.text }}</p>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  bottom: 16px;
  inset-inline: 16px;
  display: grid;
  justify-items: center;
  gap: 8px;
  z-index: 50;
  pointer-events: none;
}
.toast {
  background: var(--ink);
  color: var(--white);
  padding: 12px 16px;
  border-inline-start: 6px solid #2f9e44;
  font-size: 14px;
  max-width: 420px;
  box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.15);
}
.toast.error {
  border-color: var(--accent-light);
}
</style>
