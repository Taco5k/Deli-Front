<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <div class="wrap auth">
    <div class="auth__card">
      <h1>{{ title }}</h1>
      <slot />
    </div>
    <aside class="auth__side">
      <slot name="side" />
    </aside>
  </div>
</template>

<style scoped>
.auth {
  display: grid;
  gap: 24px;
  padding-top: 40px;
  max-width: 980px;
}
.auth__card {
  border: 2px solid var(--ink);
  padding: 28px 22px;
  display: grid;
  gap: 18px;
  align-content: start;
}
.auth__card h1 {
  font-size: 40px;
  text-transform: uppercase;
}
@media (min-width: 820px) {
  .auth {
    grid-template-columns: 1.2fr 1fr;
    gap: 40px;
    padding-top: 64px;
  }
  .auth__card {
    padding: 36px;
  }
}
</style>
