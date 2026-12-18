<script setup lang="ts">
import type { Item, Paged } from '~/utils/types'

type Review = { id: string; comment: string | null; rating: number | null; userName: string | null; creationDate: string }

const { t, locale } = useLocale()
const route = useRoute()
const id = computed(() => route.params.id as string)
const cart = useCart()
const toast = useToast()
const { isLoggedIn } = useAuth()

const { data: item, status, error, refresh } = useApi<Item>(() => `/api/items/${id.value}`, { key: `item-${id.value}` })
const { data: related } = useApi<Paged<Item>>('/api/items/itemsyoumaylike', { key: `related-${id.value}`, query: { ItemId: id.value } })
const reviewQuery = computed(() => ({ ItemId: id.value, PageNumber: 1, PageSize: 20 }))
const { data: reviews, refresh: refreshReviews } = useApi<Paged<Review>>('/api/items/getallreviews', { key: `reviews-${id.value}`, query: reviewQuery })

const qty = ref(1)
const stock = computed(() => item.value?.availableQuantity ?? 0)
const onSale = computed(() => item.value?.salePrice != null && item.value.salePrice < (item.value.price ?? 0))
const price = computed(() => (onSale.value ? item.value?.salePrice : item.value?.price) ?? 0)
// Hashtags in descriptions feed the API's tag system; they read badly on a product page.
const description = computed(() => item.value?.description?.replace(/#\S+/g, '').trim())

async function addToCart() {
  try {
    await cart.add(id.value, qty.value)
    if (isLoggedIn.value) toast.show(t('added'))
  } catch (e) {
    toast.show((e as Error).message, 'error')
  }
}

const rating = ref(5)
const comment = ref('')
const posting = ref(false)
async function postReview() {
  posting.value = true
  try {
    await api('/api/items/createreview', { method: 'POST', body: { itemId: id.value, rating: rating.value, comment: comment.value } })
    comment.value = ''
    toast.show(t('reviewThanks'))
    await Promise.all([refreshReviews(), refresh()])
  } catch (e) {
    toast.show((e as Error).message, 'error')
  } finally {
    posting.value = false
  }
}

useSeoMeta({
  title: () => (item.value ? `${item.value.name} · ${t('brand')}` : t('brand')),
  description: () => item.value?.mainDetails ?? '',
  ogImage: () => item.value?.mainImage ?? undefined,
})
</script>

<template>
  <div class="wrap page">
    <div v-if="status === 'pending' && !item" class="layout">
      <div class="skeleton" style="aspect-ratio: 1" />
      <div class="skeleton" style="height: 320px" />
    </div>

    <div v-else-if="error || !item" class="missing">
      <h1>{{ t('notFound') }}</h1>
      <NuxtLink to="/products" class="btn">{{ t('backToShop') }}</NuxtLink>
    </div>

    <template v-else>
      <nav class="crumbs mono" aria-label="Breadcrumb">
        <NuxtLink to="/products">{{ t('allProducts') }}</NuxtLink>
        <span aria-hidden="true">/</span>
        <NuxtLink v-if="item.categoryName" :to="`/products?category=${item.categoryId}`">{{ item.categoryName }}</NuxtLink>
      </nav>

      <div class="layout">
        <div class="shot">
          <span class="mono shot__ref">{{ t('ref') }} {{ item.refNumber }}</span>
          <span v-if="onSale" class="shot__sale mono">−{{ Math.round(item.salePercintage ?? 0) }}%</span>
          <img :src="item.mainImage ?? ''" :alt="item.name" width="200" height="200">
        </div>

        <div class="info">
          <h1 class="name">{{ item.name }}</h1>
          <p class="details">{{ item.mainDetails }}</p>
          <p v-if="item.reviewsCount" class="stars">
            <span aria-hidden="true">{{ '★'.repeat(Math.round(item.avgRating ?? 0)) }}</span>
            <span class="mono">{{ (item.avgRating ?? 0).toFixed(1) }} · {{ item.reviewsCount }}</span>
          </p>

          <div class="buy">
            <p class="price mono">
              {{ formatIQD(price, locale) }}
              <s v-if="onSale">{{ formatIQD(item.price, locale) }}</s>
            </p>
            <p class="stock" :class="{ low: stock > 0 && stock < 30, out: stock === 0 }">
              {{ stock === 0 ? t('outOfStock') : stock < 30 ? t('lowStock', { n: stock }) : t('inStock') }}
            </p>
            <div class="buy__row">
              <div class="stepper" role="group" :aria-label="t('quantity')">
                <button type="button" :disabled="qty <= 1" aria-label="−1" @click="qty--">−</button>
                <output class="mono" aria-live="polite">{{ qty }}</output>
                <button type="button" :disabled="qty >= stock" aria-label="+1" @click="qty++">+</button>
              </div>
              <button type="button" class="btn add" :disabled="stock === 0 || cart.busy.value === id" @click="addToCart">
                {{ t('addToCart') }}
              </button>
            </div>
            <ul class="perks">
              <li>{{ t('delivery5k') }}</li>
              <li>{{ t('warranty1y') }}</li>
              <li>{{ t('cod') }}</li>
            </ul>
          </div>

          <section v-if="Object.keys(item.additionalInfo ?? {}).length" class="specs" aria-labelledby="specs">
            <h2 id="specs" class="sub mono">{{ t('specs') }}</h2>
            <dl>
              <div v-for="(v, k) in item.additionalInfo" :key="k">
                <dt>{{ k }}</dt>
                <dd class="mono" dir="ltr">{{ v }}</dd>
              </div>
            </dl>
          </section>

          <section v-if="description" aria-labelledby="desc">
            <h2 id="desc" class="sub mono">{{ t('description') }}</h2>
            <p class="desc">{{ description }}</p>
          </section>
        </div>
      </div>

      <section class="block" aria-labelledby="reviews">
        <SectionHead id="reviews" :title="t('reviewsTitle')" />
        <div class="reviews">
          <div class="reviews__list">
            <p v-if="!reviews?.data.length" class="muted">{{ t('noReviews') }}</p>
            <article v-for="r in reviews?.data" :key="r.id" class="review">
              <p class="stars" :aria-label="`${r.rating} / 5`"><span aria-hidden="true">{{ '★'.repeat(r.rating ?? 0) }}</span></p>
              <p>{{ r.comment }}</p>
              <p class="muted small">{{ r.userName }}</p>
            </article>
          </div>
          <form v-if="isLoggedIn" class="review-form" @submit.prevent="postReview">
            <h3 class="sub mono">{{ t('writeReview') }}</h3>
            <fieldset class="rate">
              <legend class="visually-hidden">{{ t('yourRating') }}</legend>
              <label v-for="n in 5" :key="n" :class="{ on: n <= rating }">
                <input v-model="rating" type="radio" name="rating" :value="n" class="visually-hidden">
                <span aria-hidden="true">★</span><span class="visually-hidden">{{ n }}</span>
              </label>
            </fieldset>
            <label class="field">
              <span>{{ t('yourReview') }}</span>
              <textarea v-model="comment" rows="3" required maxlength="500" />
            </label>
            <button type="submit" class="btn" :disabled="posting">{{ t('submit') }}</button>
          </form>
          <p v-else class="muted">
            <NuxtLink :to="{ path: '/login', query: { next: route.fullPath } }" class="link">{{ t('signInToReview') }}</NuxtLink>
          </p>
        </div>
      </section>

      <section v-if="related?.data?.length" class="block" aria-labelledby="related">
        <SectionHead id="related" :title="t('youMayLike')" />
        <div class="grid">
          <ProductCard v-for="r in related.data" :key="r.id" :item="r" />
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.page {
  padding-top: 24px;
}
.crumbs {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: var(--steel);
  margin-bottom: 18px;
}
.crumbs a:hover {
  color: var(--ink);
  text-decoration: underline;
}
.layout {
  display: grid;
  gap: 28px;
}
.shot {
  position: relative;
  background: var(--paper);
  border: 1px solid var(--line);
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  padding: 12%;
}
.shot img {
  width: 100%;
  height: auto;
}
.shot__ref {
  position: absolute;
  top: 14px;
  inset-inline-start: 14px;
  font-size: 12px;
  color: var(--steel);
}
.shot__sale {
  position: absolute;
  top: 0;
  inset-inline-end: 0;
  background: var(--accent);
  color: var(--white);
  padding: 8px 12px;
  font-size: 15px;
}
.name {
  font-size: clamp(36px, 6vw, 56px);
  text-transform: uppercase;
}
.details {
  margin-top: 10px;
  font-size: 17px;
  color: var(--ink-2);
}
.stars {
  margin-top: 10px;
  color: var(--accent);
  display: flex;
  gap: 8px;
  align-items: center;
}
.stars .mono {
  color: var(--steel);
  font-size: 12px;
}
.buy {
  margin-top: 22px;
  padding: 20px;
  border: 2px solid var(--ink);
}
.price {
  font-size: 30px;
  font-weight: 500;
  display: flex;
  align-items: baseline;
  gap: 12px;
  flex-wrap: wrap;
}
.price s {
  font-size: 16px;
  color: var(--steel);
  font-weight: 400;
}
.stock {
  font-size: 13px;
  color: #2f7a3a;
  margin-top: 4px;
}
.stock.low {
  color: #a35a00;
}
.stock.out {
  color: var(--accent);
}
.buy__row {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}
.stepper {
  display: flex;
  border: 2px solid var(--ink);
  height: 48px;
}
.stepper button {
  width: 44px;
  border: 0;
  background: var(--white);
  font-size: 20px;
}
.stepper button:disabled {
  opacity: 0.3;
}
.stepper output {
  width: 40px;
  display: grid;
  place-items: center;
  font-size: 16px;
}
.add {
  flex: 1;
  justify-content: center;
  background: var(--accent);
  border-color: var(--accent);
}
.add:hover {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--white);
}
.add:disabled {
  opacity: 0.4;
  pointer-events: none;
}
.perks {
  list-style: none;
  margin: 16px 0 0;
  padding: 14px 0 0;
  border-top: 1px solid var(--line);
  display: grid;
  gap: 6px;
  font-size: 13px;
  color: var(--ink-2);
}
.perks li::before {
  content: '— ';
  color: var(--accent);
}
.sub {
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--steel);
  font-weight: 500;
  margin: 28px 0 10px;
  font-family: var(--mono);
}
.specs dl {
  margin: 0;
  border-top: 1px solid var(--ink);
}
.specs dl div {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 0;
  border-bottom: 1px solid var(--line);
  font-size: 14px;
}
.specs dd {
  margin: 0;
  font-weight: 500;
}
.desc {
  max-width: 62ch;
}
.block {
  margin-top: 72px;
}
.reviews {
  display: grid;
  gap: 28px;
}
.reviews__list {
  display: grid;
  gap: 12px;
  align-content: start;
}
.review {
  border: 1px solid var(--line);
  padding: 16px;
  display: grid;
  gap: 6px;
}
.muted {
  color: var(--steel);
}
.small {
  font-size: 13px;
}
.link {
  text-decoration: underline;
  text-underline-offset: 3px;
  color: var(--ink);
}
.review-form {
  display: grid;
  gap: 14px;
  align-content: start;
  padding: 20px;
  background: var(--paper);
}
.review-form .sub {
  margin: 0;
}
.rate {
  border: 0;
  padding: 0;
  margin: 0;
  display: flex;
  gap: 4px;
}
.rate label {
  font-size: 28px;
  color: var(--line);
  cursor: pointer;
  line-height: 1;
}
.rate label.on {
  color: var(--accent);
}
.rate label:focus-within {
  outline: 3px solid var(--accent);
}
.field {
  display: grid;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
}
.field textarea {
  border: 1px solid var(--ink);
  padding: 10px;
  font: inherit;
  font-weight: 400;
  resize: vertical;
}
.review-form .btn {
  justify-self: start;
}
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}
.missing {
  display: grid;
  justify-items: start;
  gap: 20px;
  padding: 80px 0;
}
.missing h1 {
  font-size: 44px;
  text-transform: uppercase;
}
@media (min-width: 860px) {
  .layout {
    grid-template-columns: 1fr 1fr;
    gap: 56px;
    align-items: start;
  }
  .shot {
    position: sticky;
    top: 16px;
  }
  .reviews {
    grid-template-columns: 1.4fr 1fr;
    gap: 40px;
  }
  .grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
  }
}
</style>
