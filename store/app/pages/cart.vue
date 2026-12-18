<script setup lang="ts">
definePageMeta({ middleware: 'auth' })

const { t, locale } = useLocale()
const { cart, busy, refresh, setQuantity, remove } = useCart()
const toast = useToast()
const loading = ref(!cart.value)

onMounted(async () => {
  await refresh()
  loading.value = false
})

async function change(itemId: string, q: number) {
  try {
    await setQuantity(itemId, q)
  } catch (e) {
    toast.show((e as Error).message, 'error')
  }
}

const lines = computed(() => cart.value?.cartOrderDto ?? [])
const subtotal = computed(() => lines.value.reduce((s, l) => s + l.price * l.quantity, 0))

useSeoMeta({ title: () => `${t('yourCart')} · ${t('brand')}`, robots: 'noindex' })
</script>

<template>
  <div class="wrap page">
    <h1 class="title">{{ t('yourCart') }}</h1>

    <div v-if="loading" class="skeleton" style="height: 240px" />

    <div v-else-if="!lines.length" class="empty">
      <p>{{ t('emptyCart') }}</p>
      <NuxtLink to="/products" class="btn">{{ t('startShopping') }}</NuxtLink>
    </div>

    <div v-else class="layout">
      <ul class="lines">
        <li v-for="l in lines" :key="l.id" class="line" :class="{ dim: busy === l.itemId }">
          <NuxtLink :to="l.isPackage ? '/kits' : `/products/${l.itemId}`" class="line__img">
            <img :src="l.image ?? ''" :alt="l.name" width="200" height="200">
          </NuxtLink>
          <div class="line__main">
            <NuxtLink :to="l.isPackage ? '/kits' : `/products/${l.itemId}`" class="line__name">{{ l.name }}</NuxtLink>
            <p class="mono line__unit">
              {{ formatIQD(l.price, locale) }}
              <s v-if="l.originalPrice > l.price">{{ formatIQD(l.originalPrice, locale) }}</s>
            </p>
            <div class="line__row">
              <div class="stepper" role="group" :aria-label="`${t('quantity')}: ${l.name}`">
                <button type="button" :disabled="l.quantity <= 1 || !!busy" aria-label="−1" @click="change(l.itemId, l.quantity - 1)">−</button>
                <output class="mono">{{ l.quantity }}</output>
                <button type="button" :disabled="l.quantity >= l.maxQuantity || !!busy" aria-label="+1" @click="change(l.itemId, l.quantity + 1)">+</button>
              </div>
              <button type="button" class="remove" :disabled="!!busy" @click="remove(l)">{{ t('remove') }}</button>
            </div>
          </div>
          <p class="mono line__total">{{ formatIQD(l.price * l.quantity, locale) }}</p>
        </li>
      </ul>

      <aside class="summary">
        <dl>
          <div><dt>{{ t('subtotal') }}</dt><dd class="mono">{{ formatIQD(subtotal, locale) }}</dd></div>
          <div><dt>{{ t('deliveryFee') }}</dt><dd class="muted">{{ t('calculatedAtCheckout') }}</dd></div>
        </dl>
        <NuxtLink to="/checkout" class="btn btn--accent">{{ t('checkout') }}</NuxtLink>
        <p class="muted small">{{ t('cod') }} · {{ t('delivery5k') }}</p>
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
  padding: 32px 0;
  color: var(--steel);
}
.layout {
  display: grid;
  gap: 28px;
}
.lines {
  list-style: none;
  margin: 0;
  padding: 0;
}
.line {
  display: grid;
  grid-template-columns: 84px 1fr;
  gap: 14px;
  padding: 16px 0;
  border-bottom: 1px solid var(--line);
  transition: opacity 0.15s;
}
.line.dim {
  opacity: 0.5;
}
.line__img {
  background: var(--paper);
  padding: 10px;
  aspect-ratio: 1;
}
.line__img img {
  width: 100%;
  height: auto;
}
.line__name {
  font-weight: 600;
}
.line__unit {
  font-size: 13px;
  color: var(--steel);
  margin-top: 2px;
}
.line__unit s {
  margin-inline-start: 6px;
}
.line__row {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 10px;
}
.line__total {
  grid-column: 2;
  font-weight: 500;
}
.stepper {
  display: flex;
  border: 1px solid var(--ink);
  height: 36px;
}
.stepper button {
  width: 34px;
  border: 0;
  background: var(--white);
  font-size: 18px;
}
.stepper button:disabled {
  opacity: 0.3;
}
.stepper output {
  width: 34px;
  display: grid;
  place-items: center;
}
.remove {
  background: none;
  border: 0;
  padding: 0;
  color: var(--steel);
  text-decoration: underline;
  text-underline-offset: 3px;
  font-size: 13px;
}
.summary {
  border: 2px solid var(--ink);
  padding: 20px;
  display: grid;
  gap: 16px;
  align-content: start;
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
.muted {
  color: var(--steel);
}
.small {
  font-size: 12px;
}
@media (min-width: 860px) {
  .layout {
    grid-template-columns: 1fr 340px;
    gap: 48px;
    align-items: start;
  }
  .line {
    grid-template-columns: 96px 1fr auto;
  }
  .line__total {
    grid-column: auto;
  }
  .summary {
    position: sticky;
    top: 16px;
  }
}
</style>
