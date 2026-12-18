<script setup lang="ts">
defineProps<{ page: number; pages: number; total: number }>()
defineEmits<{ go: [page: number] }>()
</script>

<template>
  <nav v-if="pages > 1 || total" class="pager" aria-label="Pages">
    <span class="mono muted">{{ total }} total</span>
    <span class="pager__btns">
      <button type="button" class="btn btn--ghost btn--small" :disabled="page <= 1" @click="$emit('go', page - 1)">Previous</button>
      <span class="mono">{{ page }} / {{ Math.max(1, pages) }}</span>
      <button type="button" class="btn btn--ghost btn--small" :disabled="page >= pages" @click="$emit('go', page + 1)">Next</button>
    </span>
  </nav>
</template>

<style scoped>
.pager {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  font-size: 12px;
}
.pager__btns {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
