<script setup lang="ts">
import { computed, ref } from 'vue'
import BarChart from '../components/BarChart.vue'
import { api, type Paged } from '../lib/api'
import { iqd, num, ORDER_STATUS } from '../lib/format'
import { useQuery } from '../lib/useQuery'

type Stats = {
  numNewUsers: number
  numTodayOrders: number
  numOrderTypePending: number
  numOrderTypeAccepted: number
  numOrderTypePickedUp: number
  numOrderTypeDelivering: number
  numOrderTypeDelivered: number
  numOrderTypeCanceled: number
  numOrderTypeRejected: number
  numOfItems: number
  numOfActiveItems: number
  numOfCategories: number
  numOfOrderDelegators: number
  ordersGraph: number[]
}
type Item = { id: string; name: string; refNumber: string; timesSold: number; availableQuantity: number; price: number; mainImage: string }

// GraphType: 0 = last month, 1 = last week, 2 = last day (see StatisticsController in the API).
const ranges = [
  { id: 0, label: '30 days' },
  { id: 1, label: '7 days' },
  { id: 2, label: '24 hours' },
]
const range = ref(0)

const stats = useQuery(() => api<Stats>('/api/statistics', { query: { GraphType: range.value } }), [range])
const best = useQuery(() => api<Paged<Item>>('/api/items', { query: { GetMostSold: true, PageNumber: 1, PageSize: 5 } }))
const lowStock = useQuery(() => api<Paged<Item>>('/api/items', { query: { PageNumber: 1, PageSize: 100 } }))

const labels = computed(() => {
  const n = stats.data.value?.ordersGraph.length ?? 0
  const now = new Date()
  return Array.from({ length: n }, (_, i) => {
    if (range.value === 2) return `${String(i).padStart(2, '0')}:00`
    const d = new Date(now)
    d.setDate(now.getDate() - n + i)
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(d)
  })
})

const statusRows = computed(() => {
  const s = stats.data.value
  if (!s) return []
  const rows = [
    { id: 1, n: s.numOrderTypePending },
    { id: 2, n: s.numOrderTypeAccepted },
    { id: 3, n: s.numOrderTypePickedUp },
    { id: 4, n: s.numOrderTypeDelivering },
    { id: 5, n: s.numOrderTypeDelivered },
    { id: 6, n: s.numOrderTypeCanceled },
    { id: 7, n: s.numOrderTypeRejected },
  ]
  const max = Math.max(1, ...rows.map((r) => r.n))
  return rows.map((r) => ({ ...r, label: ORDER_STATUS[r.id], pct: (r.n / max) * 100 }))
})

const low = computed(() =>
  (lowStock.data.value?.data ?? [])
    .filter((i) => (i.availableQuantity ?? 0) < 30)
    .sort((a, b) => a.availableQuantity - b.availableQuantity)
    .slice(0, 5),
)
const rangeTotal = computed(() => (stats.data.value?.ordersGraph ?? []).reduce((a, b) => a + b, 0))
</script>

<template>
  <div>
    <div class="page-head">
      <h1 class="page-title">Overview</h1>
      <div class="seg" role="group" aria-label="Time range">
        <button v-for="r in ranges" :key="r.id" type="button" :aria-pressed="range === r.id" :class="{ on: range === r.id }" @click="range = r.id">
          {{ r.label }}
        </button>
      </div>
    </div>

    <p v-if="stats.error.value" class="panel state state--error">{{ stats.error.value }}</p>

    <section class="tiles" aria-label="Key numbers">
      <template v-if="stats.loading.value && !stats.data.value">
        <div v-for="n in 4" :key="n" class="tile skeleton" style="height: 104px" />
      </template>
      <template v-else-if="stats.data.value">
        <RouterLink to="/orders?status=1" class="tile tile--alert">
          <span class="panel-title">Waiting for you</span>
          <strong class="mono">{{ num(stats.data.value.numOrderTypePending) }}</strong>
          <span class="muted">pending orders</span>
        </RouterLink>
        <div class="tile">
          <span class="panel-title">Orders, {{ ranges[range]?.label }}</span>
          <strong class="mono">{{ num(rangeTotal) }}</strong>
          <span class="muted">placed</span>
        </div>
        <div class="tile">
          <span class="panel-title">New customers</span>
          <strong class="mono">{{ num(stats.data.value.numNewUsers) }}</strong>
          <span class="muted">last 30 days</span>
        </div>
        <RouterLink to="/products" class="tile">
          <span class="panel-title">Catalogue</span>
          <strong class="mono">{{ num(stats.data.value.numOfActiveItems) }}</strong>
          <span class="muted">active of {{ stats.data.value.numOfItems }} products</span>
        </RouterLink>
      </template>
    </section>

    <div class="cols">
      <section class="panel box" aria-labelledby="orders-h">
        <h2 id="orders-h" class="panel-title">Orders per {{ range === 2 ? 'hour' : 'day' }}</h2>
        <div v-if="stats.loading.value && !stats.data.value" class="skeleton" style="height: 220px" />
        <p v-else-if="!rangeTotal" class="state">No orders in this period yet.</p>
        <BarChart
          v-else
          :values="stats.data.value?.ordersGraph ?? []"
          :labels="labels"
          unit="orders"
          :caption="`Orders per ${range === 2 ? 'hour' : 'day'}, ${ranges[range]?.label}`"
        />
      </section>

      <section class="panel box" aria-labelledby="status-h">
        <h2 id="status-h" class="panel-title">All orders by status</h2>
        <ul class="hbars">
          <li v-for="r in statusRows" :key="r.id">
            <RouterLink :to="`/orders?status=${r.id}`">
              <span>{{ r.label }}</span>
              <span class="hbars__track"><span class="hbars__bar" :class="{ alert: r.id === 1 }" :style="{ width: `${r.pct}%` }" /></span>
              <span class="mono">{{ r.n }}</span>
            </RouterLink>
          </li>
        </ul>
      </section>
    </div>

    <div class="cols cols--even">
      <section class="panel box" aria-labelledby="best-h">
        <h2 id="best-h" class="panel-title">Best sellers</h2>
        <p v-if="best.error.value" class="state state--error">{{ best.error.value }}</p>
        <table v-else>
          <thead><tr><th>Product</th><th class="num">Sold</th><th class="num">Price</th></tr></thead>
          <tbody>
            <tr v-for="i in best.data.value?.data" :key="i.id">
              <td><span class="prod"><img :src="i.mainImage" alt="" width="28" height="28">{{ i.name }}</span></td>
              <td class="num">{{ i.timesSold ?? 0 }}</td>
              <td class="num">{{ iqd(i.price) }}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section class="panel box" aria-labelledby="low-h">
        <h2 id="low-h" class="panel-title">Running low (under 30)</h2>
        <p v-if="!lowStock.loading.value && !low.length" class="state">Every product has at least 30 in stock.</p>
        <table v-else>
          <thead><tr><th>Product</th><th>REF</th><th class="num">In stock</th></tr></thead>
          <tbody>
            <tr v-for="i in low" :key="i.id">
              <td><span class="prod"><img :src="i.mainImage" alt="" width="28" height="28">{{ i.name }}</span></td>
              <td class="mono muted nowrap">{{ i.refNumber }}</td>
              <td class="num" :class="{ zero: !i.availableQuantity }">{{ i.availableQuantity }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </div>
  </div>
</template>

<style scoped>
.seg {
  display: flex;
  border: 1px solid var(--ink);
  background: var(--white);
}
.seg button {
  border: 0;
  background: none;
  padding: 7px 14px;
  font-weight: 600;
  font-size: 13px;
}
.seg button + button {
  border-inline-start: 1px solid var(--ink);
}
.seg button.on {
  background: var(--ink);
  color: var(--white);
}
.tiles {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}
.tile {
  background: var(--white);
  border: 1px solid var(--line);
  padding: 16px;
  display: grid;
  gap: 6px;
  text-decoration: none;
}
a.tile:hover {
  border-color: var(--ink);
}
.tile strong {
  font-size: 34px;
  font-weight: 500;
  line-height: 1;
}
.tile .muted {
  font-size: 12px;
}
.tile--alert {
  border-top: 4px solid var(--accent);
}
.cols {
  display: grid;
  gap: 12px;
  margin-bottom: 12px;
}
.box {
  padding: 18px;
  display: grid;
  gap: 16px;
  align-content: start;
  min-width: 0;
}
.box table th:first-child,
.box table td:first-child {
  padding-inline-start: 0;
}
.box table th:last-child,
.box table td:last-child {
  padding-inline-end: 0;
}
.hbars {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 4px;
}
.hbars a {
  display: grid;
  grid-template-columns: 84px 1fr 36px;
  align-items: center;
  gap: 10px;
  padding: 6px 0;
  text-decoration: none;
  font-size: 13px;
}
.hbars a:hover span:first-child {
  text-decoration: underline;
}
.hbars .mono {
  text-align: end;
}
.hbars__track {
  height: 12px;
  background: var(--paper);
}
.hbars__bar {
  display: block;
  height: 100%;
  background: var(--ink);
  border-radius: 0 2px 2px 0;
}
.hbars__bar.alert {
  background: var(--accent);
}
.prod {
  display: flex;
  align-items: center;
  gap: 10px;
}
.prod img {
  background: var(--paper);
  padding: 2px;
}
.zero {
  color: var(--accent);
  font-weight: 600;
}
@media (min-width: 1100px) {
  .tiles {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  .cols {
    grid-template-columns: 1.7fr 1fr;
  }
  .cols--even {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
