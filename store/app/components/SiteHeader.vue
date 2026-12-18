<script setup lang="ts">
import type { Category, Paged } from '~/utils/types'

const { t, toggle } = useLocale()
const { user, isLoggedIn, logout } = useAuth()
const { count } = useCart()
const firstName = computed(() => user.value?.fullName?.split(' ')[0] ?? '')

function signOut() {
  logout()
  navigateTo('/')
}
const { data: cats } = useApi<Paged<Category>>('/api/categories', {
  key: 'nav-categories',
  query: { PageNumber: 1, PageSize: 12 },
})

const q = ref('')
function search() {
  if (q.value.trim()) navigateTo({ path: '/products', query: { q: q.value.trim() } })
}
</script>

<template>
  <header class="header">
    <a href="#main" class="visually-hidden">Skip to content</a>
    <div class="topbar">
      <div class="wrap topbar__in">
        <span>{{ t('topbar') }}</span>
        <button class="topbar__lang" type="button" @click="toggle">{{ t('language') }}</button>
      </div>
    </div>

    <div class="wrap bar">
      <NuxtLink to="/" class="logo" :aria-label="t('brand')">
        <span class="logo__mark" aria-hidden="true"><span /></span>
        <span class="logo__word">{{ t('brand') }}</span>
      </NuxtLink>

      <form class="search" role="search" @submit.prevent="search">
        <label for="q" class="visually-hidden">{{ t('searchLabel') }}</label>
        <input id="q" v-model="q" type="search" :placeholder="t('search')" autocomplete="off">
        <button type="submit" aria-label="Search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
        </button>
      </form>

      <nav class="actions" aria-label="Account">
        <template v-if="isLoggedIn">
          <NuxtLink to="/account/orders" class="actions__link">{{ t('myOrders') }}</NuxtLink>
          <button type="button" class="actions__link actions__out" :title="t('signOut')" @click="signOut">
            {{ t('signOut') }}<span class="visually-hidden"> ({{ firstName }})</span>
          </button>
        </template>
        <NuxtLink v-else to="/login" class="actions__link">{{ t('account') }}</NuxtLink>
        <NuxtLink to="/cart" class="actions__cart">
          {{ t('cart') }}
          <ClientOnly>
            <span class="actions__count mono" aria-live="polite">{{ count }}</span>
            <template #fallback><span class="actions__count mono">0</span></template>
          </ClientOnly>
        </NuxtLink>
      </nav>
    </div>

    <nav class="cats" aria-label="Categories">
      <div class="wrap cats__in">
        <NuxtLink v-for="c in [...(cats?.data ?? [])].reverse()" :key="c.id" :to="`/products?category=${c.id}`">{{ c.name }}</NuxtLink>
      </div>
    </nav>
  </header>
</template>

<style scoped>
.topbar {
  background: var(--ink);
  color: #cfccc3;
  font-size: 13px;
}
.topbar__in {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 34px;
  gap: 12px;
}
.topbar__in span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.topbar__lang {
  background: none;
  border: 0;
  color: var(--accent-light);
  font-weight: 600;
  padding: 4px 0;
  flex: none;
}

.bar {
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-areas: 'logo actions' 'search search';
  gap: 14px 20px;
  align-items: center;
  padding-top: 16px;
  padding-bottom: 16px;
}
.logo {
  grid-area: logo;
  display: flex;
  align-items: center;
  gap: 10px;
}
.logo__mark {
  width: 30px;
  height: 30px;
  background: var(--accent);
  display: grid;
  place-items: center;
}
.logo__mark span {
  width: 12px;
  height: 12px;
  background: var(--white);
}
.logo__word {
  font: 800 28px/1 var(--display);
  text-transform: uppercase;
  letter-spacing: 0.01em;
}
[dir='rtl'] .logo__word {
  font-size: 22px;
  text-transform: none;
}

.search {
  grid-area: search;
  display: flex;
  border: 2px solid var(--ink);
  height: 48px;
}
.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  padding: 0 14px;
  font: inherit;
  background: var(--white);
}
.search input:focus {
  outline: none;
}
.search:focus-within {
  outline: 3px solid var(--accent);
  outline-offset: 2px;
}
.search button {
  width: 52px;
  border: 0;
  background: var(--accent);
  color: var(--white);
  display: grid;
  place-items: center;
}

.actions {
  grid-area: actions;
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 16px;
  font-weight: 600;
  font-size: 14px;
}
.actions__out {
  background: none;
  border: 0;
  padding: 0;
  font-weight: 600;
  color: var(--steel);
}
.actions__link:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.actions__cart {
  display: flex;
  align-items: center;
  gap: 8px;
}
.actions__count {
  min-width: 26px;
  height: 26px;
  padding: 0 6px;
  display: grid;
  place-items: center;
  background: var(--ink);
  color: var(--accent-light);
  font-size: 13px;
}

.cats {
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
}
.cats__in {
  display: flex;
  gap: 26px;
  overflow-x: auto;
  scrollbar-width: none;
  height: 46px;
  align-items: center;
}
.cats__in a {
  white-space: nowrap;
  font-weight: 600;
  font-size: 14px;
  color: var(--ink-2);
  padding: 12px 0;
  border-bottom: 3px solid transparent;
}
.cats__in a:hover {
  border-color: var(--accent);
  color: var(--ink);
}

@media (min-width: 860px) {
  .bar {
    grid-template-columns: auto 1fr auto;
    grid-template-areas: 'logo search actions';
    gap: 32px;
    padding-top: 20px;
    padding-bottom: 20px;
  }
  .logo__word {
    font-size: 32px;
  }
}
</style>
