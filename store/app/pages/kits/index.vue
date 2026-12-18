<script setup lang="ts">
import type { Package, Paged } from '~/utils/types'

const { t, locale } = useLocale()
const cart = useCart()
const toast = useToast()
const { data, status, error, refresh } = useApi<Paged<Package>>('/api/packages', { key: 'kits', query: { PageNumber: 1, PageSize: 20 } })

const partsCost = (k: Package) => (k.items ?? []).reduce((s, i) => s + (i.price ?? 0), 0)

async function add(id: string) {
  try {
    await cart.add(id)
    if (useAuth().isLoggedIn.value) toast.show(t('added'))
  } catch (e) {
    toast.show((e as Error).message, 'error')
  }
}

useSeoMeta({ title: () => `${t('bundles')} · ${t('brand')}`, description: () => t('kitsNote') })
</script>

<template>
  <div class="wrap page">
    <SectionHead :title="t('bundles')" :note="t('kitsNote')" />
    <LoadError v-if="error" @retry="refresh()" />
    <div v-else-if="status === 'pending' && !data" class="skeleton" style="height: 260px" />
    <p v-else-if="!data?.data.length" class="muted">{{ t('empty') }}</p>
    <div v-else class="kits">
      <article v-for="k in data.data" :key="k.id" class="kit">
        <div class="kit__img"><img :src="k.image ?? ''" alt="" width="200" height="200"></div>
        <div class="kit__body">
          <h2 class="kit__name">{{ k.name }}</h2>
          <p>{{ k.description }}</p>
          <ul>
            <li v-for="i in k.items" :key="i.id">
              <NuxtLink :to="`/products/${i.id}`">{{ i.name }}</NuxtLink>
              <span class="mono muted">{{ formatIQD(i.price, locale) }}</span>
            </li>
          </ul>
          <div class="kit__buy">
            <p class="mono">
              <strong>{{ formatIQD(k.price, locale) }}</strong>
              <s class="muted">{{ formatIQD(partsCost(k), locale) }}</s>
            </p>
            <button type="button" class="btn btn--accent" :disabled="cart.busy.value === k.id" @click="add(k.id)">{{ t('addToCart') }}</button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.page {
  padding-top: 40px;
}
.kits {
  display: grid;
  gap: 20px;
}
.kit {
  display: grid;
  border: 2px solid var(--ink);
}
.kit__img {
  background: var(--paper);
  display: grid;
  place-items: center;
  padding: 32px;
  border-bottom: 2px solid var(--ink);
}
.kit__img img {
  width: 60%;
  max-width: 220px;
  height: auto;
}
.kit__body {
  padding: 22px;
  display: grid;
  gap: 12px;
  align-content: start;
}
.kit__name {
  font-size: 36px;
  text-transform: uppercase;
}
ul {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid var(--line);
}
li {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--line);
  font-size: 14px;
}
li a:hover {
  text-decoration: underline;
}
.kit__buy {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 6px;
}
.kit__buy p {
  display: flex;
  gap: 10px;
  align-items: baseline;
  font-size: 22px;
}
.kit__buy s {
  font-size: 14px;
}
.muted {
  color: var(--steel);
}
@media (min-width: 860px) {
  .kit {
    grid-template-columns: 320px 1fr;
  }
  .kit__img {
    border-bottom: 0;
    border-inline-end: 2px solid var(--ink);
  }
}
</style>
