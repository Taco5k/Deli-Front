<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()
const panel = ref<HTMLElement | null>(null)

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => {
  document.addEventListener('keydown', onKey)
  panel.value?.focus()
})
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="backdrop" @click.self="emit('close')">
    <section ref="panel" class="drawer" role="dialog" aria-modal="true" :aria-label="title" tabindex="-1">
      <header class="drawer__head">
        <h2>{{ title }}</h2>
        <button type="button" class="close" aria-label="Close" @click="emit('close')">×</button>
      </header>
      <div class="drawer__body"><slot /></div>
      <footer v-if="$slots.footer" class="drawer__foot"><slot name="footer" /></footer>
    </section>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(30, 30, 28, 0.45);
  z-index: 50;
  display: flex;
  justify-content: flex-end;
}
.drawer {
  width: min(560px, 100%);
  height: 100%;
  background: var(--white);
  display: flex;
  flex-direction: column;
  outline: none;
}
.drawer__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 20px;
  border-bottom: 2px solid var(--ink);
}
.drawer__head h2 {
  font: 800 28px/1 var(--display);
  text-transform: uppercase;
}
.close {
  background: none;
  border: 0;
  font-size: 28px;
  line-height: 1;
  padding: 0 4px;
}
.drawer__body {
  padding: 20px;
  overflow-y: auto;
  flex: 1;
  display: grid;
  gap: 16px;
  align-content: start;
}
.drawer__foot {
  padding: 14px 20px;
  border-top: 1px solid var(--line);
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}
</style>
