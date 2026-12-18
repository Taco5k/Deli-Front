<script setup lang="ts">
import { computed, ref } from 'vue'

// One series of counts over time. Plain SVG keeps the bundle small and the markup readable.
const props = defineProps<{ values: number[]; labels: string[]; unit: string; caption: string }>()

const W = 720
const H = 220
const PAD = { top: 12, right: 8, bottom: 26, left: 32 }
const innerW = W - PAD.left - PAD.right
const innerH = H - PAD.top - PAD.bottom

const max = computed(() => {
  const m = Math.max(1, ...props.values)
  // Round the top of the scale to a friendly number.
  const step = m <= 5 ? 1 : m <= 10 ? 2 : m <= 50 ? 10 : 20
  return Math.ceil(m / step) * step
})
const ticks = computed(() => [0, max.value / 2, max.value])
const slot = computed(() => innerW / Math.max(1, props.values.length))
const barW = computed(() => Math.max(2, Math.min(28, slot.value - 4)))
const y = (v: number) => PAD.top + innerH - (v / max.value) * innerH

const hover = ref<number | null>(null)
const labelEvery = computed(() => Math.ceil(props.values.length / 8))
</script>

<template>
  <figure class="chart">
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" :aria-label="caption" @mouseleave="hover = null">
      <g v-for="t in ticks" :key="t">
        <line :x1="PAD.left" :x2="W - PAD.right" :y1="y(t)" :y2="y(t)" class="grid" />
        <text :x="PAD.left - 8" :y="y(t) + 4" class="tick" text-anchor="end">{{ t }}</text>
      </g>
      <g v-for="(v, i) in values" :key="i">
        <rect
          :x="PAD.left + i * slot + (slot - barW) / 2"
          :y="y(v)"
          :width="barW"
          :height="Math.max(0, PAD.top + innerH - y(v))"
          :class="['bar', { on: hover === i }]"
        />
        <!-- Hit area is the full column so thin bars are easy to hover. -->
        <rect :x="PAD.left + i * slot" :y="PAD.top" :width="slot" :height="innerH" class="hit" @mouseenter="hover = i" />
        <text v-if="i % labelEvery === 0" :x="PAD.left + i * slot + slot / 2" :y="H - 6" class="tick" text-anchor="middle">{{ labels[i] }}</text>
      </g>
      <line :x1="PAD.left" :x2="W - PAD.right" :y1="PAD.top + innerH" :y2="PAD.top + innerH" class="axis" />
    </svg>
    <div
      v-if="hover !== null"
      class="tip"
      :style="{ left: `${((PAD.left + hover * slot + slot / 2) / W) * 100}%`, top: `${(y(values[hover] ?? 0) / H) * 100}%` }"
    >
      <span class="muted">{{ labels[hover] }}</span>
      <strong class="mono">{{ values[hover] }} {{ unit }}</strong>
    </div>
    <figcaption class="visually-hidden">{{ caption }}</figcaption>
    <table class="visually-hidden">
      <tr v-for="(v, i) in values" :key="i"><th>{{ labels[i] }}</th><td>{{ v }}</td></tr>
    </table>
  </figure>
</template>

<style scoped>
.chart {
  position: relative;
  margin: 0;
}
svg {
  display: block;
  width: 100%;
  height: auto;
}
.grid {
  stroke: var(--line);
  stroke-width: 1;
}
.axis {
  stroke: var(--ink);
  stroke-width: 1;
}
.tick {
  font: 400 11px var(--mono);
  fill: var(--steel);
}
.bar {
  fill: var(--ink);
  transition: fill 0.1s;
}
.bar.on {
  fill: var(--accent);
}
.hit {
  fill: transparent;
}
.tip {
  position: absolute;
  transform: translate(-50%, calc(-100% - 10px));
  background: var(--ink);
  color: var(--white);
  padding: 6px 10px;
  display: grid;
  font-size: 12px;
  pointer-events: none;
  white-space: nowrap;
}
.tip .muted {
  color: #b9b6ad;
}
</style>
