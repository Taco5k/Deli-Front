<script setup lang="ts">
import { ORDER_STATUS } from '../lib/format'
defineProps<{ status: number }>()
</script>

<template>
  <span class="badge mono" :data-s="status">{{ ORDER_STATUS[status] ?? status }}</span>
</template>

<style scoped>
.badge {
  display: inline-block;
  font-size: 11px;
  padding: 3px 7px;
  border: 1px solid var(--ink);
  white-space: nowrap;
}
.badge[data-s='1'] {
  border-color: var(--warn);
  color: var(--warn);
}
.badge[data-s='5'] {
  background: var(--ink);
  color: var(--white);
}
.badge[data-s='6'],
.badge[data-s='7'] {
  border-color: var(--accent);
  color: var(--accent);
}
</style>
