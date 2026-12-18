<script setup lang="ts">
import type { Paged } from '~/utils/types'

definePageMeta({ middleware: 'auth' })

type Address = { id: string; name: string; fullAddress: string; phoneNumber: string; governorateId: string; stateId: string }
type Place = { id: string; name: string }

const { t, locale } = useLocale()
const { cart, refresh: refreshCart } = useCart()
const toast = useToast()

const { data: addresses, refresh: refreshAddresses, status: addrStatus } = useApi<Paged<Address>>('/api/addresss/getmyaddresses', {
  key: 'my-addresses',
  query: { PageNumber: 1, PageSize: 20 },
})
const { data: govs } = useApi<Paged<Place>>('/api/governorates', { key: 'govs', query: { PageNumber: 1, PageSize: 30 } })

onMounted(refreshCart)

const addressId = ref<string | null>(null)
watch(
  addresses,
  (a) => {
    const first = a?.data[0]
    if (!addressId.value && first) addressId.value = first.id
  },
  { immediate: true },
)

// Delivery price depends on whether the address is in the warehouse's governorate.
const delivery = ref<number | null>(null)
watch(addressId, async (id) => {
  delivery.value = null
  if (!id) return
  try {
    const res = await api<{ deliveryPrice: number }>(`/api/orders/getdeliveryprice${id}`)
    delivery.value = res.deliveryPrice
  } catch (e) {
    toast.show((e as Error).message, 'error')
  }
}, { immediate: true })

// New address form
const adding = ref(false)
const newAddr = reactive({ name: '', governorateId: '', stateId: '', fullAddress: '', phoneNumber: '' })
const states = ref<Place[]>([])
watch(
  () => newAddr.governorateId,
  async (g) => {
    newAddr.stateId = ''
    states.value = g ? (await api<Paged<Place>>('/api/states', { query: { GovernorateId: g, PageNumber: 1, PageSize: 100 } })).data : []
  },
)
const savingAddr = ref(false)
async function saveAddress() {
  savingAddr.value = true
  try {
    const a = await api<Address>('/api/addresss', { method: 'POST', body: { ...newAddr, latitude: 0, longitude: 0 } })
    await refreshAddresses()
    addressId.value = a.id
    adding.value = false
    Object.assign(newAddr, { name: '', governorateId: '', stateId: '', fullAddress: '', phoneNumber: '' })
  } catch (e) {
    toast.show((e as Error).message, 'error')
  } finally {
    savingAddr.value = false
  }
}
watch(addresses, (a) => {
  if (a && !a.data.length) adding.value = true
})

// Coupon
const couponCode = ref('')
const coupon = ref<{ code: string; discount: number; isPercentage: boolean; isFreeShipping: boolean } | null>(null)
const couponError = ref('')
async function applyCoupon() {
  couponError.value = ''
  try {
    const res = await api<{ discount: number; isPercentage: boolean; isFreeShipping: boolean }>(`/api/orders/checkcoupon${encodeURIComponent(couponCode.value.trim())}`)
    coupon.value = { code: couponCode.value.trim(), ...res }
  } catch (e) {
    coupon.value = null
    couponError.value = (e as Error).message
  }
}

const lines = computed(() => cart.value?.cartOrderDto ?? [])
const subtotal = computed(() => lines.value.reduce((s, l) => s + l.price * l.quantity, 0))
const discount = computed(() => {
  if (!coupon.value) return 0
  return coupon.value.isPercentage ? Math.round((subtotal.value * coupon.value.discount) / 100) : coupon.value.discount
})
const shipping = computed(() => (coupon.value?.isFreeShipping ? 0 : delivery.value ?? 0))
const total = computed(() => Math.max(0, subtotal.value - discount.value) + shipping.value)

const note = ref('')
const placing = ref(false)
async function placeOrder() {
  if (!addressId.value) return toast.show(t('chooseAddress'), 'error')
  placing.value = true
  try {
    await api('/api/orders', {
      method: 'POST',
      body: { addressId: addressId.value, note: note.value || null, couponCode: coupon.value?.code ?? null, itemId: [] },
    })
    await refreshCart()
    toast.show(t('orderPlaced'))
    await navigateTo('/account/orders?placed=1')
  } catch (e) {
    toast.show((e as Error).message, 'error')
  } finally {
    placing.value = false
  }
}

useSeoMeta({ title: () => `${t('checkout')} · ${t('brand')}`, robots: 'noindex' })
</script>

<template>
  <div class="wrap page">
    <h1 class="title">{{ t('checkout') }}</h1>

    <div v-if="cart && !lines.length" class="empty">
      <p>{{ t('emptyCart') }}</p>
      <NuxtLink to="/products" class="btn">{{ t('startShopping') }}</NuxtLink>
    </div>

    <div v-else class="layout">
      <div class="steps">
        <section class="step" aria-labelledby="s1">
          <h2 id="s1" class="step__h"><span class="mono">01</span> {{ t('deliverTo') }}</h2>

          <div v-if="addrStatus === 'pending' && !addresses" class="skeleton" style="height: 90px" />
          <fieldset v-else-if="addresses?.data.length" class="addresses">
            <legend class="visually-hidden">{{ t('deliverTo') }}</legend>
            <label v-for="a in addresses.data" :key="a.id" class="addr" :class="{ on: addressId === a.id }">
              <input v-model="addressId" type="radio" name="address" :value="a.id">
              <span>
                <strong>{{ a.name }}</strong>
                <span class="muted">{{ a.fullAddress }}</span>
                <span class="mono muted small" dir="ltr">{{ a.phoneNumber }}</span>
              </span>
            </label>
          </fieldset>

          <button v-if="!adding" type="button" class="text-link add-addr" @click="adding = true">+ {{ t('addAddress') }}</button>
          <form v-else class="addr-form" @submit.prevent="saveAddress">
            <label class="field">
              <span>{{ t('addressName') }}</span>
              <input v-model="newAddr.name" required>
            </label>
            <div class="two">
              <label class="field">
                <span>{{ t('governorate') }}</span>
                <select v-model="newAddr.governorateId" required>
                  <option value="" disabled />
                  <option v-for="g in govs?.data" :key="g.id" :value="g.id">{{ g.name }}</option>
                </select>
              </label>
              <label class="field">
                <span>{{ t('area') }}</span>
                <select v-model="newAddr.stateId" required :disabled="!states.length">
                  <option value="" disabled />
                  <option v-for="s in states" :key="s.id" :value="s.id">{{ s.name }}</option>
                </select>
              </label>
            </div>
            <label class="field">
              <span>{{ t('street') }}</span>
              <input v-model="newAddr.fullAddress" required>
            </label>
            <label class="field">
              <span>{{ t('phone') }}</span>
              <input v-model="newAddr.phoneNumber" type="tel" inputmode="tel" dir="ltr" placeholder="07XX XXX XXXX" required pattern="07[0-9 ]{9,12}">
            </label>
            <div class="row">
              <button type="submit" class="btn" :disabled="savingAddr">{{ t('saveAddress') }}</button>
              <button v-if="addresses?.data.length" type="button" class="btn btn--ghost" @click="adding = false">{{ t('cancel') }}</button>
            </div>
          </form>
        </section>

        <section class="step" aria-labelledby="s2">
          <h2 id="s2" class="step__h"><span class="mono">02</span> {{ t('payment') }}</h2>
          <p class="cod">{{ t('cod') }}</p>
          <label class="field">
            <span>{{ t('note') }}</span>
            <textarea v-model="note" rows="2" maxlength="300" />
          </label>
        </section>
      </div>

      <aside class="summary">
        <ul class="mini">
          <li v-for="l in lines" :key="l.id">
            <span>{{ l.name }} <span class="mono muted">× {{ l.quantity }}</span></span>
            <span class="mono">{{ formatIQD(l.price * l.quantity, locale) }}</span>
          </li>
        </ul>

        <form class="coupon" @submit.prevent="applyCoupon">
          <label class="field">
            <span>{{ t('coupon') }}</span>
            <span class="coupon__row">
              <input v-model="couponCode" class="mono" autocapitalize="characters">
              <button type="submit" class="btn btn--ghost" :disabled="!couponCode">{{ t('applyCoupon') }}</button>
            </span>
          </label>
          <p v-if="couponError" class="form-error small" role="alert">{{ couponError }}</p>
          <p v-else-if="coupon" class="ok small">{{ t('couponOk') }}</p>
        </form>

        <dl>
          <div><dt>{{ t('subtotal') }}</dt><dd class="mono">{{ formatIQD(subtotal, locale) }}</dd></div>
          <div v-if="discount"><dt>{{ t('discount') }}</dt><dd class="mono">−{{ formatIQD(discount, locale) }}</dd></div>
          <div>
            <dt>{{ t('deliveryFee') }}</dt>
            <dd class="mono">{{ delivery == null ? '—' : formatIQD(shipping, locale) }}</dd>
          </div>
          <div class="grand"><dt>{{ t('total') }}</dt><dd class="mono">{{ formatIQD(total, locale) }}</dd></div>
        </dl>
        <button type="button" class="btn btn--accent" :disabled="placing || !addressId || !lines.length" @click="placeOrder">
          {{ t('placeOrder') }}
        </button>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding-top: 32px;
}
.title {
  font-size: clamp(36px, 7vw, 60px);
  text-transform: uppercase;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--ink);
  margin-bottom: 24px;
}
.empty {
  display: grid;
  justify-items: start;
  gap: 16px;
  color: var(--steel);
}
.layout {
  display: grid;
  gap: 28px;
}
.steps {
  display: grid;
  gap: 36px;
}
.step {
  display: grid;
  gap: 14px;
}
.step__h {
  font: 600 20px/1.2 var(--body);
  letter-spacing: 0;
  display: flex;
  gap: 10px;
  align-items: baseline;
}
.step__h .mono {
  font-size: 13px;
  color: var(--accent);
}
.addresses {
  border: 0;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 8px;
}
.addr {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 14px;
  border: 1px solid var(--line);
  cursor: pointer;
}
.addr.on {
  border: 2px solid var(--ink);
  padding: 13px;
}
.addr input {
  accent-color: var(--accent);
  margin-top: 4px;
}
.addr > span {
  display: grid;
  gap: 2px;
}
.add-addr {
  justify-self: start;
  background: none;
  border: 0;
  padding: 0;
}
.addr-form {
  display: grid;
  gap: 14px;
  padding: 18px;
  background: var(--paper);
}
.two {
  display: grid;
  gap: 14px;
}
.row {
  display: flex;
  gap: 10px;
}
.cod {
  padding: 14px;
  border: 2px solid var(--ink);
  font-weight: 600;
}
.summary {
  border: 2px solid var(--ink);
  padding: 20px;
  display: grid;
  gap: 18px;
  align-content: start;
}
.mini {
  list-style: none;
  margin: 0;
  padding: 0 0 14px;
  border-bottom: 1px solid var(--line);
  display: grid;
  gap: 8px;
  font-size: 14px;
}
.mini li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.coupon__row {
  display: flex;
  gap: 6px;
}
.coupon__row .btn {
  height: 46px;
  padding: 0 14px;
}
.summary dl {
  margin: 0;
  display: grid;
  gap: 10px;
}
.summary dl div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.summary dd {
  margin: 0;
}
.grand {
  padding-top: 12px;
  border-top: 2px solid var(--ink);
  font-weight: 600;
  font-size: 18px;
}
.muted {
  color: var(--steel);
}
.small {
  font-size: 12px;
}
.ok {
  color: #2f7a3a;
}
@media (min-width: 600px) {
  .two {
    grid-template-columns: 1fr 1fr;
  }
}
@media (min-width: 900px) {
  .layout {
    grid-template-columns: 1fr 380px;
    gap: 48px;
    align-items: start;
  }
  .summary {
    position: sticky;
    top: 16px;
  }
}
</style>
