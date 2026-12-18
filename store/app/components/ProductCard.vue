<script setup lang="ts">
import type { Item } from '~/utils/types'

const props = defineProps<{ item: Item }>()
const { t, locale } = useLocale()
const cart = useCart()
const toast = useToast()

async function add() {
  try {
    await cart.add(props.item.id)
    if (useAuth().isLoggedIn.value) toast.show(t('added'))
  } catch (e) {
    toast.show((e as Error).message, 'error')
  }
}

const onSale = computed(() => props.item.salePrice != null && props.item.salePrice < (props.item.price ?? 0))
const stock = computed(() => props.item.availableQuantity ?? 0)
</script>

<template>
  <article class="card">
    <NuxtLink :to="`/products/${item.id}`" class="card__img">
      <span class="card__ref mono">{{ t('ref') }} {{ item.refNumber }}</span>
      <span v-if="onSale" class="card__sale mono">−{{ Math.round(item.salePercintage ?? 0) }}%</span>
      <img :src="item.mainImage ?? '/products/drill.svg'" :alt="item.name" loading="lazy" width="200" height="200">
    </NuxtLink>
    <div class="card__body">
      <h3 class="card__name">
        <NuxtLink :to="`/products/${item.id}`">{{ item.name }}</NuxtLink>
      </h3>
      <p class="card__details">{{ item.mainDetails }}</p>
      <p class="card__stock" :class="{ low: stock > 0 && stock < 30, out: stock === 0 }">
        {{ stock === 0 ? t('outOfStock') : stock < 30 ? t('lowStock', { n: stock }) : t('inStock') }}
      </p>
      <div class="card__buy">
        <p class="card__price mono">
          <span>{{ formatIQD(onSale ? item.salePrice : item.price, locale) }}</span>
          <s v-if="onSale">{{ formatIQD(item.price, locale) }}</s>
        </p>
        <button class="card__add" type="button" :disabled="stock === 0 || cart.busy.value === item.id" @click="add" :aria-label="t('addLabel', { name: item.name })">
          {{ t('add') }}
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  background: var(--white);
  border: 1px solid var(--line);
  min-width: 0;
}
.card__img {
  position: relative;
  background: var(--paper);
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  padding: 10%;
  border-bottom: 1px solid var(--line);
}
.card__img img {
  width: 100%;
  height: auto;
  transition: transform 0.25s ease;
}
.card:hover .card__img img {
  transform: scale(1.05) rotate(-2deg);
}
.card__ref {
  position: absolute;
  top: 10px;
  inset-inline-start: 10px;
  font-size: 11px;
  color: var(--steel);
}
.card__sale {
  position: absolute;
  top: 0;
  inset-inline-end: 0;
  background: var(--ink);
  color: var(--white);
  font-size: 13px;
  font-weight: 500;
  padding: 5px 8px;
}
.card__body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px;
  flex: 1;
}
.card__name {
  font: 600 16px/1.3 var(--body);
  letter-spacing: 0;
}
.card__name a:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.card__details {
  color: var(--steel);
  font-size: 13px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card__stock {
  font-size: 12px;
  color: #2f7a3a;
  margin-top: 4px;
}
.card__stock.low {
  color: #a35a00;
}
.card__stock.out {
  color: var(--red);
}
.card__buy {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
  margin-top: auto;
  padding-top: 12px;
}
.card__price {
  display: flex;
  flex-direction: column;
  white-space: nowrap;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.2;
}
.card__price s {
  font-size: 12px;
  color: var(--steel);
  font-weight: 400;
}
.card__add {
  height: 38px;
  padding: 0 14px;
  border: 2px solid var(--accent);
  background: var(--accent);
  color: var(--white);
  font-weight: 600;
  font-size: 14px;
}
@media (max-width: 480px) {
  .card__add {
    width: 100%;
  }
}
.card__add:hover {
  border-color: var(--ink);
  background: var(--ink);
  color: var(--accent-light);
}
.card__add:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
