<script setup lang="ts">
defineEmits<{ retry: [] }>()
const { t } = useLocale()
</script>

<template>
  <div class="err" role="alert">
    <p>{{ t('loadError') }}</p>
    <button type="button" class="btn btn--ghost" @click="$emit('retry')">{{ t('retry') }}</button>
  </div>
</template>

<style scoped>
.err {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px;
  border: 1px dashed var(--steel);
  background: var(--paper);
}
</style>
