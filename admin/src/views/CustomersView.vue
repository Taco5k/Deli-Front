<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Pager from '../components/Pager.vue'
import { api, type Paged } from '../lib/api'
import { date } from '../lib/format'
import { useQuery } from '../lib/useQuery'

type User = { id: string; fullName: string; email: string | null; phoneNumber: string | null; successfullOrders: number | null; isLocked: boolean; creationDate: string }

const route = useRoute()
const router = useRouter()
const page = computed(() => Number(route.query.page ?? 1))
const q = ref((route.query.q as string) ?? '')
const sortByOrders = computed(() => route.query.sort === 'orders')

const users = useQuery(
  () =>
    api<Paged<User>>('/api/users', {
      query: { UserType: 0, PageNumber: page.value, PageSize: 20, FullName: (route.query.q as string) || undefined, SortBySuccessfulOrders: sortByOrders.value },
    }),
  [page, () => route.query.q, sortByOrders],
)

function setQuery(patch: Record<string, string | undefined>) {
  router.push({ query: { ...route.query, ...patch } })
}
</script>

<template>
  <div>
    <div class="page-head">
      <h1 class="page-title">Customers</h1>
    </div>
    <section class="panel">
      <form class="filters" role="search" @submit.prevent="setQuery({ q: q.trim() || undefined, page: undefined })">
        <label class="field"><span>Name</span><input v-model="q" placeholder="Search by name"></label>
        <label class="field">
          <span>Sort</span>
          <select :value="sortByOrders ? 'orders' : ''" @change="setQuery({ sort: ($event.target as HTMLSelectElement).value || undefined, page: undefined })">
            <option value="">Newest first</option>
            <option value="orders">Most delivered orders</option>
          </select>
        </label>
        <button type="submit" class="btn btn--small">Search</button>
      </form>

      <p v-if="users.error.value" class="state state--error">{{ users.error.value }}</p>
      <div v-else-if="users.loading.value && !users.data.value" class="skeleton" style="height: 300px" />
      <p v-else-if="!users.data.value?.data.length" class="state">No customers found.</p>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Joined</th><th class="num">Delivered orders</th><th>Account</th></tr></thead>
          <tbody>
            <tr v-for="u in users.data.value.data" :key="u.id">
              <td><strong>{{ u.fullName }}</strong></td>
              <td class="muted">{{ u.email }}</td>
              <td class="muted">{{ date(u.creationDate) }}</td>
              <td class="num">{{ u.successfullOrders ?? 0 }}</td>
              <td><span class="tag" :class="{ off: u.isLocked }">{{ u.isLocked ? 'Locked' : 'Active' }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pager v-if="users.data.value" :page="page" :pages="users.data.value.pagesCount" :total="users.data.value.totalCount" @go="(p) => setQuery({ page: String(p) })" />
    </section>
  </div>
</template>

<style scoped>
.tag {
  font: 500 11px var(--mono);
  padding: 2px 6px;
  border: 1px solid var(--ok);
  color: var(--ok);
}
.tag.off {
  border-color: var(--accent);
  color: var(--accent);
}
th:first-child,
td:first-child {
  padding-inline-start: 14px;
}
</style>
