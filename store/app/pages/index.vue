<script setup lang="ts">
import type { About, Category, Hero, Item, Package, Paged, Partner, Question, Stats, Testimonial } from '~/utils/types'

const { t, locale } = useLocale()

const { data: hero } = useApi<Hero>('/api/homepage/discoverdeli', { key: 'hero' })
const { data: cats, status: catsStatus, error: catsError, refresh: refreshCats } = useApi<Paged<Category>>('/api/categories', {
  key: 'home-categories',
  query: { PageNumber: 1, PageSize: 8 },
})
const { data: sale, status: saleStatus, error: saleError, refresh: refreshSale } = useApi<Paged<Item>>('/api/items', {
  key: 'home-sale',
  query: { PageNumber: 1, PageSize: 4, IsSale: true, IsActive: true },
})
const { data: latest, status: latestStatus, error: latestError, refresh: refreshLatest } = useApi<Paged<Item>>('/api/items', {
  key: 'home-latest',
  query: { PageNumber: 1, PageSize: 8, IsActive: true },
})
const { data: kits } = useApi<Paged<Package>>('/api/packages', { key: 'home-kits', query: { PageNumber: 1, PageSize: 2 } })
const { data: stats } = useApi<Stats>('/api/homepage/statistics', { key: 'stats' })
const { data: about } = useApi<About>('/api/homepage/whoarewe', { key: 'about' })
const { data: reviews } = useApi<Paged<Testimonial>>('/api/testmonials', { key: 'reviews', query: { PageNumber: 1, PageSize: 3 } })
const { data: partners } = useApi<Paged<Partner>>('/api/partners', { key: 'partners', query: { PageNumber: 1, PageSize: 8 } })
const { data: faq } = useApi<Paged<Question>>('/api/questions', { key: 'faq', query: { PageNumber: 1, PageSize: 6 } })

// The API lists newest first; show categories in the order they were set up.
const orderedCats = computed(() => [...(cats.value?.data ?? [])].reverse())

// The hero drawing gets spec callouts from the first sale item, like a page in a printed catalogue.
const heroItem = computed(() => [...(sale.value?.data ?? [])].sort((a, b) => (b.price ?? 0) - (a.price ?? 0))[0])
const heroSpecs = computed(() => Object.entries(heroItem.value?.additionalInfo ?? {}).slice(0, 3))

const features = computed(() =>
  hero.value
    ? [1, 2, 3].map((n) => ({
        title: hero.value![`miniTitle${n}` as keyof Hero],
        text: hero.value![`miniDescription${n}` as keyof Hero],
      }))
    : [],
)
const statList = computed(() =>
  stats.value ? [1, 2, 3, 4].map((n) => ({ count: stats.value![`statCount${n}` as keyof Stats], name: stats.value![`statName${n}` as keyof Stats] })) : [],
)

useSeoMeta({
  title: () => `${t('brand')} · ${hero.value?.title ?? ''}`,
  ogTitle: () => t('brand'),
  description: () => hero.value?.description ?? '',
})
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="hero">
      <div class="wrap hero__grid">
        <div class="hero__copy">
          <h1 class="hero__title">{{ hero?.title }}</h1>
          <p class="hero__lead">{{ hero?.description }}</p>
          <div class="hero__cta">
            <NuxtLink to="/products" class="btn">{{ hero?.redirectButton }}</NuxtLink>
            <NuxtLink to="/products?sale=1" class="btn btn--ghost">{{ t('onSale') }}</NuxtLink>
          </div>
        </div>

        <NuxtLink v-if="heroItem" :to="`/products/${heroItem.id}`" class="plate" :aria-label="heroItem.name">
          <span class="plate__ref mono">{{ t('ref') }} {{ heroItem.refNumber }}</span>
          <img :src="heroItem.mainImage ?? ''" alt="" width="200" height="200">
          <dl class="plate__specs mono">
            <div v-for="[k, v] in heroSpecs" :key="k">
              <dt>{{ k }}</dt>
              <dd dir="ltr">{{ v }}</dd>
            </div>
          </dl>
          <div class="plate__foot">
            <span>{{ heroItem.name }}</span>
            <span class="mono plate__price">{{ formatIQD(heroItem.salePrice ?? heroItem.price, locale) }}</span>
          </div>
        </NuxtLink>
        <div v-else class="plate skeleton" aria-hidden="true" />
      </div>

      <div class="wrap">
        <ol class="perks">
          <li v-for="(f, i) in features" :key="i">
            <span class="perks__n mono">0{{ i + 1 }}</span>
            <div>
              <h2 class="perks__title">{{ f.title }}</h2>
              <p>{{ f.text }}</p>
            </div>
          </li>
        </ol>
      </div>
    </section>

    <!-- Categories -->
    <section class="wrap block" aria-labelledby="cats">
      <SectionHead id="cats" :title="t('categories')" :note="t('categoriesNote')" to="/products" />
      <LoadError v-if="catsError" @retry="refreshCats()" />
      <div v-else class="cats">
        <template v-if="catsStatus === 'pending'">
          <div v-for="n in 5" :key="n" class="cat skeleton" style="height: 180px" />
        </template>
        <NuxtLink v-for="c in orderedCats" v-else :key="c.id" :to="`/products?category=${c.id}`" class="cat">
          <img :src="c.image ?? ''" alt="" width="200" height="200" loading="lazy">
          <span class="cat__name">{{ c.name }}</span>
          <span class="cat__count mono">{{ t('items', { n: c.numOfItems ?? 0 }) }}</span>
        </NuxtLink>
      </div>
    </section>

    <!-- Sale -->
    <section class="wrap block" aria-labelledby="sale">
      <SectionHead id="sale" :title="t('onSale')" :note="t('onSaleNote')" to="/products?sale=1" />
      <LoadError v-if="saleError" @retry="refreshSale()" />
      <div v-else class="grid">
        <template v-if="saleStatus === 'pending'">
          <div v-for="n in 4" :key="n" class="skeleton" style="aspect-ratio: 3/4" />
        </template>
        <p v-else-if="!sale?.data.length" class="empty">{{ t('empty') }}</p>
        <ProductCard v-for="item in sale?.data" v-else :key="item.id" :item="item" />
      </div>
    </section>

    <!-- Kits -->
    <section v-if="kits?.data.length" class="wrap block" aria-labelledby="kits">
      <SectionHead id="kits" :title="t('bundles')" :note="t('bundlesNote')" to="/kits" />
      <div class="kits">
        <NuxtLink v-for="k in kits.data" :key="k.id" :to="`/kits/${k.id}`" class="kit">
          <div class="kit__text">
            <h3 class="kit__name">{{ k.name }}</h3>
            <p class="kit__desc">{{ k.description }}</p>
            <p class="kit__label mono">{{ t('kitIncludes') }}</p>
            <ul class="kit__items">
              <li v-for="i in k.items" :key="i.id">{{ i.name }}</li>
            </ul>
          </div>
          <div class="kit__side">
            <img :src="k.image ?? ''" alt="" width="200" height="200" loading="lazy">
            <p class="kit__price mono">{{ formatIQD(k.price, locale) }}</p>
          </div>
        </NuxtLink>
      </div>
    </section>

    <!-- Latest -->
    <section class="wrap block" aria-labelledby="latest">
      <SectionHead id="latest" :title="t('latest')" to="/products" />
      <LoadError v-if="latestError" @retry="refreshLatest()" />
      <div v-else class="grid">
        <template v-if="latestStatus === 'pending'">
          <div v-for="n in 8" :key="n" class="skeleton" style="aspect-ratio: 3/4" />
        </template>
        <ProductCard v-for="item in latest?.data" v-else :key="item.id" :item="item" />
      </div>
    </section>

    <!-- Stats -->
    <section v-if="statList.length" class="stats" aria-label="Numbers">
      <div class="wrap stats__grid">
        <div v-for="s in statList" :key="s.name" class="stat">
          <p class="stat__n mono">{{ s.count }}</p>
          <p class="stat__label">{{ s.name }}</p>
        </div>
      </div>
    </section>

    <!-- About -->
    <section v-if="about?.title" class="wrap block about" aria-labelledby="about">
      <div class="about__text">
        <p class="mono about__kicker">{{ t('about') }}</p>
        <h2 id="about" class="about__title">{{ about.title }}</h2>
        <p>{{ about.description }}</p>
      </div>
      <div class="about__imgs">
        <div v-for="img in [about.image1, about.image2, about.image3]" :key="img" class="about__img">
          <img :src="img" alt="" width="200" height="200" loading="lazy">
        </div>
      </div>
    </section>

    <!-- Reviews -->
    <section v-if="reviews?.data.length" class="wrap block" aria-labelledby="reviews">
      <SectionHead id="reviews" :title="t('reviews')" />
      <div class="reviews">
        <figure v-for="r in reviews.data" :key="r.id" class="review">
          <p class="review__stars" :aria-label="`${r.rating} / 5`">
            <span aria-hidden="true">{{ '★'.repeat(r.rating) }}<span class="dim">{{ '★'.repeat(5 - r.rating) }}</span></span>
          </p>
          <blockquote>{{ r.comment }}</blockquote>
          <figcaption>
            <strong>{{ r.name }}</strong>
            <span>{{ r.position }}</span>
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- Partners -->
    <section v-if="partners?.data.length" class="wrap partners" aria-labelledby="partners">
      <p id="partners" class="mono partners__label">{{ t('partners') }}</p>
      <ul>
        <li v-for="p in partners.data" :key="p.id">{{ p.name }}</li>
      </ul>
    </section>

    <!-- FAQ -->
    <section v-if="faq?.data.length" id="faq" class="wrap block faq" aria-labelledby="faq-title">
      <SectionHead id="faq-title" :title="t('faq')" />
      <details v-for="q in faq.data" :key="q.id">
        <summary>{{ q.question }}</summary>
        <p>{{ q.answer }}</p>
      </details>
    </section>
  </div>
</template>

<style scoped>
.block {
  margin-top: 80px;
}

/* Hero */
.hero {
  background: var(--accent);
  color: var(--white);
  border-bottom: 2px solid var(--ink);
}
.hero :focus-visible {
  outline-color: var(--white);
}
.hero .btn {
  background: var(--white);
  border-color: var(--white);
  color: var(--ink);
}
.hero .btn:hover {
  background: transparent;
  color: var(--white);
}
.hero .btn--ghost {
  background: transparent;
  color: var(--white);
}
.hero__grid {
  display: grid;
  gap: 32px;
  padding-top: 40px;
  padding-bottom: 40px;
}
.hero__title {
  font-size: clamp(52px, 11vw, 104px);
  text-transform: uppercase;
  max-width: 9ch;
}
[dir='rtl'] .hero__title {
  font-size: clamp(40px, 8vw, 72px);
  max-width: 10ch;
}
.hero__lead {
  font-size: 18px;
  max-width: 42ch;
  margin-top: 20px;
}
.hero__cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}
.hero .btn--ghost:hover {
  background: var(--white);
  color: var(--accent);
}

.plate {
  position: relative;
  color: var(--ink);
  background: var(--paper);
  border: 2px solid var(--ink);
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-rows: auto 1fr auto;
  min-height: 340px;
  box-shadow: 8px 8px 0 var(--ink);
}
.plate__ref {
  grid-column: 1 / -1;
  padding: 12px 14px;
  font-size: 12px;
  color: var(--steel);
}
.plate img {
  width: 100%;
  max-width: 380px;
  align-self: center;
  justify-self: center;
}
.plate__specs {
  margin: 0;
  align-self: center;
  padding-inline-end: 16px;
  font-size: 12px;
  display: grid;
  gap: 12px;
}
.plate__specs div {
  border-inline-start: 2px solid var(--ink);
  padding-inline-start: 8px;
}
.plate__specs dt {
  color: var(--steel);
}
.plate__specs dd {
  margin: 0;
  font-weight: 500;
  font-size: 14px;
}
.plate__foot {
  grid-column: 1 / -1;
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  padding: 12px 14px;
  border-top: 2px solid var(--ink);
  font-weight: 600;
  background: var(--white);
}
.plate__price {
  background: var(--ink);
  color: var(--accent-light);
  padding: 4px 8px;
  white-space: nowrap;
}

.perks {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  border-top: 2px solid var(--white);
}
.perks li {
  display: flex;
  gap: 14px;
  padding: 18px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.35);
}
.perks li:last-child {
  border-bottom: 0;
}
.perks__n {
  font-size: 13px;
  padding-top: 2px;
}
.perks__title {
  font: 600 16px/1.3 var(--body);
  letter-spacing: 0;
}
.perks p {
  font-size: 14px;
  opacity: 0.85;
}

/* Categories */
.cats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1px;
  background: var(--line);
  border: 1px solid var(--line);
}
.cat {
  background: var(--white);
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.cat img {
  width: 64%;
  height: auto;
  margin: 0 auto 14px;
  transition: transform 0.25s;
}
.cat:last-child:nth-child(odd) {
  grid-column: span 2;
}
.cat:hover {
  background: var(--paper);
}
.cat:hover img {
  transform: translateY(-4px);
}
.cat__name {
  font-weight: 600;
}
.cat__count {
  font-size: 12px;
  color: var(--steel);
}

/* Product grids */
.grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
.empty {
  color: var(--steel);
}

/* Kits */
.kits {
  display: grid;
  gap: 16px;
}
.kit {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 16px;
  background: var(--ink);
  color: #e9e6dd;
  padding: 24px;
  border-inline-start: 8px solid var(--accent);
}
.kit__name {
  font-size: 34px;
  text-transform: uppercase;
  color: var(--white);
}
.kit__desc {
  margin-top: 8px;
  font-size: 14px;
}
.kit__label {
  margin-top: 18px;
  font-size: 11px;
  color: var(--accent-light);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.kit__items {
  margin: 6px 0 0;
  padding-inline-start: 18px;
  font-size: 14px;
}
.kit__side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: space-between;
}
.kit__side img {
  width: 96px;
  background: var(--paper);
  padding: 10px;
}
.kit__price {
  font-size: 20px;
  font-weight: 500;
  color: var(--accent-light);
  white-space: nowrap;
}

/* Stats */
.stats {
  margin-top: 96px;
  background: var(--ink);
  color: var(--white);
}
.stats__grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
}
.stat {
  padding: 32px 0;
  border-top: 1px solid #3a3a36;
}
.stat__n {
  font-size: clamp(34px, 6vw, 56px);
  font-weight: 500;
  color: var(--accent-light);
  line-height: 1;
}
.stat__label {
  margin-top: 8px;
  color: #cfccc3;
  font-size: 14px;
}

/* About */
.about {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 32px;
}
.about__kicker {
  font-size: 12px;
  color: var(--steel);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.about__title {
  font-size: clamp(34px, 6vw, 56px);
  text-transform: uppercase;
  margin: 10px 0 18px;
}
.about__text p:last-child {
  max-width: 56ch;
  font-size: 17px;
}
.about__imgs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.about__img img {
  width: 100%;
  height: auto;
}
.about__img {
  background: var(--paper);
  border: 1px solid var(--line);
  aspect-ratio: 3 / 4;
  display: grid;
  place-items: center;
  padding: 14%;
}
.about__img:nth-child(2) {
  transform: translateY(24px);
}

/* Reviews */
.reviews {
  display: grid;
  gap: 16px;
}
.review {
  margin: 0;
  padding: 22px;
  border: 1px solid var(--line);
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.review__stars {
  color: var(--accent);
  letter-spacing: 2px;
}
.dim {
  color: var(--line);
}
.review blockquote {
  margin: 0;
  font-size: 16px;
  flex: 1;
}
.review figcaption {
  display: flex;
  flex-direction: column;
  font-size: 14px;
}
.review figcaption span {
  color: var(--steel);
}

/* Partners */
.partners {
  margin-top: 64px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 32px;
  padding-top: 24px;
  padding-bottom: 24px;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}
.partners__label {
  font-size: 12px;
  color: var(--steel);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.partners ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px 32px;
}
.partners li {
  font: 800 22px/1 var(--display);
  text-transform: uppercase;
  color: var(--steel);
}

/* FAQ */
.faq details {
  border-bottom: 1px solid var(--line);
}
.faq summary {
  cursor: pointer;
  padding: 18px 0;
  font-weight: 600;
  font-size: 17px;
  list-style: none;
  display: flex;
  justify-content: space-between;
  gap: 16px;
}
.faq summary::after {
  content: '+';
  font-family: var(--mono);
  font-size: 20px;
  line-height: 1;
}
.faq details[open] summary::after {
  content: '−';
}
.faq details p {
  padding-bottom: 18px;
  color: var(--ink-2);
  max-width: 70ch;
}

@media (min-width: 700px) {
  .cats {
    grid-template-columns: repeat(3, 1fr);
  }
  .cat:last-child:nth-child(odd) {
    grid-column: auto;
  }
  .grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }
  .perks {
    grid-template-columns: repeat(3, 1fr);
  }
  .perks li {
    border-bottom: 0;
    padding: 22px 20px 26px 0;
  }
  [dir='rtl'] .perks li {
    padding: 22px 0 26px 20px;
  }
  .perks li + li {
    border-inline-start: 1px solid rgba(255, 255, 255, 0.35);
    padding-inline-start: 20px;
  }
  .stats__grid {
    grid-template-columns: repeat(4, 1fr);
  }
  .stat {
    border-top: 0;
    padding: 44px 0;
  }
  .stat + .stat {
    border-inline-start: 1px solid #3a3a36;
    padding-inline-start: 24px;
  }
  .reviews {
    grid-template-columns: repeat(3, 1fr);
  }
  .kits {
    grid-template-columns: 1fr 1fr;
  }
}

@media (min-width: 1000px) {
  .hero__grid {
    grid-template-columns: 1.1fr 1fr;
    align-items: center;
    padding-top: 64px;
    padding-bottom: 56px;
  }
  .cats {
    grid-template-columns: repeat(5, 1fr);
  }
  .grid {
    grid-template-columns: repeat(4, 1fr);
  }
  .about {
    grid-template-columns: 1fr 1fr;
    align-items: center;
    gap: 64px;
  }
}
</style>
