<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Drawer from '../components/Drawer.vue'
import Pager from '../components/Pager.vue'
import StatusBadge from '../components/StatusBadge.vue'
import { api, type Paged } from '../lib/api'
import { date, iqd, ORDER_STATUS } from '../lib/format'
import { toast, toastError } from '../lib/toast'
import { useQuery } from '../lib/useQuery'

type Line = { id: string; name: string; quantity: number; itemPrice: number; image: string }
type Order = {
  id: string
  orderNumber: string
  orderDate: string
  orderStatus: number
  fullName: string
  email: string
  addPhoneNumber: string
  addName: string
  addFullAddress: string
  governorateName: string | null
  addGovernorateName: string | null
  note: string | null
  totalPrice: number
  itemTotalPrice: number
  deliveryPrice: number
  couponDiscount: number
  inventoryName: string | null
  deliveryId: string | null
  orderItemDto: Line[]
}
type Driver = { id: string; fullName: string; phoneNumber: string | null }

const route = useRoute()
const router = useRouter()

const status = computed(() => (route.query.status ? Number(route.query.status) : undefined))
const page = computed(() => Number(route.query.page ?? 1))
const search = ref((route.query.q as string) ?? '')

// The API's EndDate filter defaults to "now" in local server time, which can hide orders placed
// in the last few hours, so the dashboard always sends tomorrow.
const tomorrow = new Date(Date.now() + 86400000).toISOString()

const orders = useQuery(
  () =>
    api<Paged<Order>>('/api/orders', {
      query: {
        PageNumber: page.value,
        PageSize: 15,
        OrderStatus: status.value,
        OrderNumber: (route.query.q as string) || undefined,
        EndDate: tomorrow,
      },
    }),
  [status, page, () => route.query.q],
)
const drivers = useQuery(() => api<Paged<Driver>>('/api/users', { query: { UserType: 1, PageNumber: 1, PageSize: 50 } }))

function setQuery(patch: Record<string, string | undefined>) {
  router.push({ query: { ...route.query, ...patch } })
}
function submitSearch() {
  setQuery({ q: search.value.trim() || undefined, page: undefined })
}

const open = ref<Order | null>(null)
const driverId = ref('')
const saving = ref(false)
watch(open, (o) => (driverId.value = o?.deliveryId ?? ''))

// What an office user may do next. Delivering and Delivered are set by the driver app.
const actions = computed(() => {
  switch (open.value?.orderStatus) {
    case 1:
      return [
        { to: 2, label: 'Accept order', primary: true },
        { to: 7, label: 'Reject' },
      ]
    case 2:
      return [
        { to: 3, label: 'Mark picked up', primary: true },
        { to: 6, label: 'Cancel order' },
      ]
    default:
      return []
  }
})

async function changeStatus(to: number) {
  if (!open.value) return
  saving.value = true
  try {
    await api(`/api/orders/changestatus/${open.value.id}`, {
      method: 'PUT',
      body: { orderStatus: to, deliveryId: to === 2 && driverId.value ? driverId.value : null },
    })
    toast(`Order #${open.value.orderNumber} is now ${ORDER_STATUS[to]?.toLowerCase()}.`)
    open.value = null
    await orders.reload()
  } catch (e) {
    toastError(e)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div>
    <div class="page-head">
      <h1 class="page-title">Orders</h1>
    </div>

    <section class="panel">
      <div class="filters">
        <div class="tabs" role="group" aria-label="Filter by status">
          <button type="button" :class="{ on: !status }" @click="setQuery({ status: undefined, page: undefined })">All</button>
          <button v-for="(label, id) in ORDER_STATUS" :key="id" type="button" :class="{ on: status === Number(id) }" @click="setQuery({ status: String(id), page: undefined })">
            {{ label }}
          </button>
        </div>
        <form class="search" role="search" @submit.prevent="submitSearch">
          <label class="field">
            <span class="visually-hidden">Order number</span>
            <input v-model="search" class="mono" placeholder="Order number" inputmode="numeric">
          </label>
          <button type="submit" class="btn btn--small">Find</button>
        </form>
      </div>

      <p v-if="orders.error.value" class="state state--error">{{ orders.error.value }}</p>
      <div v-else-if="orders.loading.value && !orders.data.value" class="skeleton" style="height: 320px" />
      <p v-else-if="!orders.data.value?.data.length" class="state">No orders match this filter.</p>
      <div v-else class="table-wrap" :class="{ dim: orders.loading.value }">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Placed</th>
              <th>Deliver to</th>
              <th>Status</th>
              <th class="num">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="o in orders.data.value.data" :key="o.id" class="clickable" tabindex="0" @click="open = o" @keydown.enter="open = o">
              <td class="mono">#{{ o.orderNumber }}</td>
              <td>{{ o.fullName }}</td>
              <td class="muted">{{ date(o.orderDate, true) }}</td>
              <td class="muted">{{ o.addGovernorateName ?? o.governorateName ?? o.addName }}</td>
              <td><StatusBadge :status="o.orderStatus" /></td>
              <td class="num">{{ iqd(o.totalPrice) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pager
        v-if="orders.data.value"
        :page="page"
        :pages="orders.data.value.pagesCount"
        :total="orders.data.value.totalCount"
        @go="(p) => setQuery({ page: String(p) })"
      />
    </section>

    <Drawer v-if="open" :title="`Order #${open.orderNumber}`" @close="open = null">
      <div class="meta">
        <StatusBadge :status="open.orderStatus" />
        <span class="muted">{{ date(open.orderDate, true) }}</span>
      </div>

      <dl class="kv">
        <div><dt>Customer</dt><dd>{{ open.fullName }} <span class="muted">{{ open.email }}</span></dd></div>
        <div><dt>Phone</dt><dd class="mono">{{ open.addPhoneNumber }}</dd></div>
        <div><dt>Address</dt><dd>{{ open.addName }}, {{ open.addFullAddress }}</dd></div>
        <div v-if="open.inventoryName"><dt>Ships from</dt><dd>{{ open.inventoryName }}</dd></div>
        <div v-if="open.note"><dt>Note</dt><dd>{{ open.note }}</dd></div>
      </dl>

      <table>
        <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Price</th></tr></thead>
        <tbody>
          <tr v-for="l in open.orderItemDto" :key="l.id">
            <td><span class="prod"><img :src="l.image" alt="" width="28" height="28">{{ l.name }}</span></td>
            <td class="num">{{ l.quantity }}</td>
            <td class="num">{{ iqd(l.itemPrice * l.quantity) }}</td>
          </tr>
        </tbody>
      </table>

      <dl class="sum">
        <div><dt>Items</dt><dd class="mono">{{ iqd(open.itemTotalPrice) }}</dd></div>
        <div v-if="open.couponDiscount"><dt>Coupon</dt><dd class="mono">−{{ iqd(open.couponDiscount) }}</dd></div>
        <div><dt>Delivery</dt><dd class="mono">{{ iqd(open.deliveryPrice) }}</dd></div>
        <div class="grand"><dt>Total, cash on delivery</dt><dd class="mono">{{ iqd(open.totalPrice) }}</dd></div>
      </dl>

      <label v-if="open.orderStatus === 1" class="field">
        <span>Driver <small>(needed to accept)</small></span>
        <select v-model="driverId">
          <option value="" disabled>Choose a driver…</option>
          <option v-for="d in drivers.data.value?.data" :key="d.id" :value="d.id">{{ d.fullName }}</option>
        </select>
      </label>
      <p v-if="!actions.length" class="muted small">
        {{ open.orderStatus === 3 || open.orderStatus === 4 ? 'The driver updates this order from the delivery app.' : 'This order is closed.' }}
      </p>

      <template v-if="actions.length" #footer>
        <button
          v-for="a in [...actions].reverse()"
          :key="a.to"
          type="button"
          class="btn"
          :class="a.primary ? 'btn--accent' : 'btn--ghost'"
          :disabled="saving || (a.to === 2 && !driverId)"
          @click="changeStatus(a.to)"
        >
          {{ a.label }}
        </button>
      </template>
    </Drawer>
  </div>
</template>

<style scoped>
.filters {
  justify-content: space-between;
}
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.tabs button {
  border: 1px solid var(--line);
  background: var(--white);
  padding: 6px 10px;
  font-size: 13px;
  font-weight: 600;
}
.tabs button.on {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--white);
}
.search {
  display: flex;
  gap: 6px;
  align-items: center;
}
.search .field {
  min-width: 0;
  width: 160px;
}
.search input {
  height: 30px;
}
.dim {
  opacity: 0.5;
}
.meta {
  display: flex;
  gap: 12px;
  align-items: center;
}
.kv,
.sum {
  margin: 0;
  display: grid;
  gap: 8px;
}
.kv div {
  display: grid;
  grid-template-columns: 100px 1fr;
  gap: 12px;
}
.kv dt {
  color: var(--steel);
}
.kv dd,
.sum dd {
  margin: 0;
}
.sum div {
  display: flex;
  justify-content: space-between;
}
.grand {
  border-top: 2px solid var(--ink);
  padding-top: 10px;
  font-weight: 600;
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
.small {
  font-size: 12px;
}
th:first-child,
td:first-child {
  padding-inline-start: 14px;
}
</style>
