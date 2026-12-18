<script setup lang="ts">
import type { Category, Item, Paged } from '~/utils/types'

const { t } = useLocale()
const route = useRoute()
const router = useRouter()

const PAGE_SIZE = 12

// The URL is the single source of truth for filters, so results can be shared and the back button works.
const query = computed(() => ({
  PageNumber: Number(route.query.page ?? 1),
  PageSize: PAGE_SIZE,
  IsActive: true,
  Name: (route.query.q as string) || undefined,
  CategoryId: (route.query.category as string) || undefined,
  IsSale: route.query.sale ? true : undefined,
  StartPrice: route.query.min ? Number(route.query.min) : undefined,
  EndPrice: route.query.max ? Number(route.query.max) : undefined,
}))

const { data, status, error, refresh } = useApi<Paged<Item>>('/api/items', { query, key: 'catalogue' })
const { data: cats } = useApi<Paged<Category>>('/api/categories', { key: 'nav-categories', query: { PageNumber: 1, PageSize: 12 } })
const orderedCats = computed(() => [...(cats.value?.data ?? [])].reverse())

const min = ref((route.query.min as string) ?? '')
const max = ref((route.query.max as string) ?? '')
const showFilters = ref(false)

function setFilter(patch: Record<string, string | undefined>) {
  router.push({ query: { ...route.query, ...patch, page: undefined } })
}
function applyPrice() {
  setFilter({ min: min.value || undefined, max: max.value || undefined })
}
function clearAll() {
  min.value = ''
  max.value = ''
  router.push({ query: {} })
}
function goPage(n: number) {
  router.push({ query: { ...route.query, page: n > 1 ? String(n) : undefined } })
  if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
}

const title = computed(() => {
  if (route.query.q) return t('resultsFor', { q: route.query.q as string })
  if (route.query.sale) return t('onSale')
  const c = cats.value?.data.find((x) => x.id === route.query.category)
  return c?.name ?? t('allProducts')
})
const hasFilters = computed(() => Object.keys(route.query).some((k) => k !== 'page'))

useSeoMeta({ title: () => `${title.value} · ${t('brand')}` })
</script>

<template>
  <div class="wrap page">
    <header class="top">
      <h1>{{ title }}</h1>
      <p v-if="data" class="mono count">{{ t('productsCount', { n: data.totalCount }) }}</p>
      <button type="button" class="btn btn--ghost filter-toggle" :aria-expanded="showFilters" aria-controls="filters" @click="showFilters = !showFilters">
        {{ t('filters') }}
      </button>
    </header>

    <div class="layout">
      <aside id="filters" class="filters" :class="{ open: showFilters }" :aria-label="t('filters')">
        <fieldset>
          <legend class="mono">{{ t('category') }}</legend>
          <button type="button" class="chip" :class="{ on: !route.query.category }" @click="setFilter({ category: undefined })">
            {{ t('allCategories') }}
          </button>
          <button
            v-for="c in orderedCats"
            :key="c.id"
            type="button"
            class="chip"
            :class="{ on: route.query.category === c.id }"
            @click="setFilter({ category: c.id })"
          >
            {{ c.name }} <span class="mono">{{ c.numOfItems }}</span>
          </button>
        </fieldset>

        <fieldset>
          <legend class="mono">{{ t('onSale') }}</legend>
          <label class="check">
            <input type="checkbox" :checked="!!route.query.sale" @change="setFilter({ sale: ($event.target as HTMLInputElement).checked ? '1' : undefined })">
            {{ t('saleOnly') }}
          </label>
        </fieldset>

        <fieldset>
          <legend class="mono">{{ t('price') }}</legend>
          <form class="price" @submit.prevent="applyPrice">
            <label>
              <span class="visually-hidden">{{ t('min') }}</span>
              <input v-model="min" type="number" inputmode="numeric" min="0" step="500" :placeholder="t('min')">
            </label>
            <span aria-hidden="true">–</span>
            <label>
              <span class="visually-hidden">{{ t('max') }}</span>
              <input v-model="max" type="number" inputmode="numeric" min="0" step="500" :placeholder="t('max')">
            </label>
            <button type="submit" class="btn">{{ t('apply') }}</button>
          </form>
        </fieldset>

        <button v-if="hasFilters" type="button" class="clear" @click="clearAll">{{ t('clear') }}</button>
      </aside>

      <section class="results" aria-live="polite">
        <LoadError v-if="error" @retry="refresh()" />
        <div v-else-if="status === 'pending' && !data" class="grid">
          <div v-for="n in 6" :key="n" class="skeleton" style="aspect-ratio: 3/4" />
        </div>
        <div v-else-if="!data?.data.length" class="empty">
          <p>{{ t('noResults') }}</p>
          <button type="button" class="btn btn--ghost" @click="clearAll">{{ t('clear') }}</button>
        </div>
        <template v-else>
          <div class="grid" :class="{ dim: status === 'pending' }">
            <ProductCard v-for="item in data.data" :key="item.id" :item="item" />
          </div>
          <nav v-if="data.pagesCount > 1" class="pager" aria-label="Pages">
            <button type="button" class="btn btn--ghost" :disabled="data.currentPage <= 1" @click="goPage(data.currentPage - 1)">{{ t('prev') }}</button>
            <span class="mono">{{ t('page', { n: data.currentPage, total: data.pagesCount }) }}</span>
            <button type="button" class="btn btn--ghost" :disabled="data.currentPage >= data.pagesCount" @click="goPage(data.currentPage + 1)">{{ t('next') }}</button>
          </nav>
        </template>
      </section>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding-top: 32px;
}
.top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 8px 16px;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--ink);
  margin-bottom: 24px;
}
.top h1 {
  font-size: clamp(36px, 7vw, 60px);
  text-transform: uppercase;
}
.count {
  color: var(--steel);
  font-size: 13px;
  padding-bottom: 6px;
}
.filter-toggle {
  margin-inline-start: auto;
  height: 40px;
}
.layout {
  display: grid;
  gap: 24px;
}
.filters {
  display: none;
  flex-direction: column;
  gap: 22px;
  padding-bottom: 8px;
}
.filters.open {
  display: flex;
}
fieldset {
  border: 0;
  padding: 0;
  margin: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
legend {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--steel);
  margin-bottom: 8px;
  padding: 0;
}
.chip {
  border: 1px solid var(--line);
  background: var(--white);
  padding: 7px 12px;
  font-size: 14px;
  text-align: start;
}
.chip span {
  color: var(--steel);
  font-size: 11px;
}
.chip.on {
  border-color: var(--ink);
  background: var(--ink);
  color: var(--white);
}
.chip.on span {
  color: #b9b6ad;
}
.check {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 14px;
}
.check input {
  width: 18px;
  height: 18px;
  accent-color: var(--accent);
}
.price {
  display: flex;
  gap: 6px;
  align-items: center;
  width: 100%;
}
.price label {
  flex: 1;
  min-width: 0;
}
.price input {
  width: 100%;
  height: 40px;
  border: 1px solid var(--ink);
  padding: 0 8px;
  font: inherit;
  font-size: 14px;
}
.price .btn {
  height: 40px;
  padding: 0 12px;
}
.clear {
  align-self: flex-start;
  background: none;
  border: 0;
  padding: 0;
  text-decoration: underline;
  text-underline-offset: 3px;
  color: var(--steel);
}
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  transition: opacity 0.15s;
}
.grid.dim {
  opacity: 0.5;
}
.empty {
  display: grid;
  justify-items: start;
  gap: 16px;
  padding: 40px 0;
  color: var(--steel);
}
.pager {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 32px;
  font-size: 13px;
}
.pager .btn:disabled {
  opacity: 0.35;
  pointer-events: none;
}
@media (min-width: 700px) {
  .grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
  }
}
@media (min-width: 1000px) {
  .layout {
    grid-template-columns: 240px 1fr;
    gap: 40px;
  }
  .filters,
  .filters.open {
    display: flex;
    position: sticky;
    top: 16px;
    align-self: start;
  }
  .filter-toggle {
    display: none;
  }
  fieldset .chip {
    width: 100%;
    display: flex;
    justify-content: space-between;
  }
}
</style>
