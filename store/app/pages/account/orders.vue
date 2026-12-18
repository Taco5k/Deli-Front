<script setup lang="ts">
import type { Paged } from '~/utils/types'

definePageMeta({ middleware: 'auth' })

type OrderLine = { id: string; itemId: string; name: string; quantity: number; itemPrice: number; image: string | null }
type Order = {
  id: string
  orderNumber: string
  orderDate: string
  orderStatus: number
  totalPrice: number
  deliveryPrice: number
  couponDiscount: number
  addName: string
  addFullAddress: string
  orderItemDto: OrderLine[]
}

const { t, locale } = useLocale()
const route = useRoute()
const page = ref(1)
const query = computed(() => ({ PageNumber: page.value, PageSize: 10 }))
const { data, status, error, refresh } = useApi<Paged<Order>>('/api/orders/myorders', { key: 'my-orders', query })

// Happy path only: pending -> accepted -> picked up -> on the way -> delivered.
const track = [1, 2, 3, 4, 5]
const fmtDate = (d: string) =>
  new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-IQ' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(d.replace(' ', 'T') + 'Z'))

useSeoMeta({ title: () => `${t('myOrders')} · ${t('brand')}`, robots: 'noindex' })
</script>

<template>
  <div class="wrap page">
    <h1 class="title">{{ t('myOrders') }}</h1>
    <p v-if="route.query.placed" class="placed" role="status">{{ t('orderPlaced') }}</p>

    <LoadError v-if="error" @retry="refresh()" />
    <div v-else-if="status === 'pending' && !data" class="skeleton" style="height: 220px" />
    <div v-else-if="!data?.data.length" class="empty">
      <p>{{ t('noOrders') }}</p>
      <NuxtLink to="/products" class="btn">{{ t('startShopping') }}</NuxtLink>
    </div>

    <ol v-else class="orders">
      <li v-for="o in data.data" :key="o.id" class="order">
        <header class="order__head">
          <div>
            <p class="mono order__no">{{ t('orderNo') }} #{{ o.orderNumber }}</p>
            <p class="muted small">{{ t('placedOn', { d: fmtDate(o.orderDate) }) }} · {{ o.addName }}</p>
          </div>
          <span class="badge mono" :data-status="o.orderStatus">{{ t(`status_${o.orderStatus}` as any) }}</span>
        </header>

        <ol v-if="o.orderStatus <= 5" class="track" :aria-label="t(`status_${o.orderStatus}` as any)">
          <li v-for="s in track" :key="s" :class="{ done: s <= o.orderStatus }">
            <span class="small">{{ t(`status_${s}` as any) }}</span>
          </li>
        </ol>

        <ul class="items">
          <li v-for="l in o.orderItemDto" :key="l.id">
            <img :src="l.image ?? ''" alt="" width="40" height="40">
            <span>{{ l.name }} <span class="mono muted">× {{ l.quantity }}</span></span>
            <span class="mono">{{ formatIQD(l.itemPrice * l.quantity, locale) }}</span>
          </li>
        </ul>

        <footer class="order__foot">
          <span class="muted small">
            {{ t('deliveryFee') }} <span class="mono">{{ formatIQD(o.deliveryPrice, locale) }}</span>
            <template v-if="o.couponDiscount"> · {{ t('discount') }} <span class="mono">−{{ formatIQD(o.couponDiscount, locale) }}</span></template>
          </span>
          <strong class="mono">{{ formatIQD(o.totalPrice, locale) }}</strong>
        </footer>
      </li>
    </ol>

    <nav v-if="data && data.pagesCount > 1" class="pager" aria-label="Pages">
      <button type="button" class="btn btn--ghost" :disabled="page <= 1" @click="page--">{{ t('prev') }}</button>
      <span class="mono">{{ t('page', { n: page, total: data.pagesCount }) }}</span>
      <button type="button" class="btn btn--ghost" :disabled="page >= data.pagesCount" @click="page++">{{ t('next') }}</button>
    </nav>
  </div>
</template>

<style scoped>
.page {
  padding-top: 32px;
  max-width: 900px;
}
.title {
  font-size: clamp(36px, 7vw, 60px);
  text-transform: uppercase;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--ink);
  margin-bottom: 24px;
}
.placed {
  background: #e9f5ec;
  border-inline-start: 4px solid #2f9e44;
  padding: 12px 14px;
  margin-bottom: 20px;
}
.empty {
  display: grid;
  justify-items: start;
  gap: 16px;
  color: var(--steel);
}
.orders {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 16px;
}
.order {
  border: 1px solid var(--line);
  padding: 18px;
  display: grid;
  gap: 16px;
}
.order__head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: flex-start;
}
.order__no {
  font-weight: 500;
}
.badge {
  font-size: 12px;
  padding: 4px 8px;
  border: 1px solid var(--ink);
  white-space: nowrap;
}
.badge[data-status='5'] {
  background: var(--ink);
  color: var(--white);
}
.badge[data-status='6'],
.badge[data-status='7'] {
  border-color: var(--accent);
  color: var(--accent);
}
.track {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
}
.track li {
  border-top: 4px solid var(--line);
  padding-top: 6px;
  color: var(--steel);
  line-height: 1.2;
}
.track li.done {
  border-color: var(--accent);
  color: var(--ink);
}
.items {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}
.items li {
  display: grid;
  grid-template-columns: 40px 1fr auto;
  gap: 12px;
  align-items: center;
  font-size: 14px;
}
.items img {
  background: var(--paper);
  padding: 4px;
}
.order__foot {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
.muted {
  color: var(--steel);
}
.small {
  font-size: 12px;
}
.pager {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 28px;
  font-size: 13px;
}
@media (max-width: 520px) {
  .track span {
    font-size: 10px;
  }
}
</style>
