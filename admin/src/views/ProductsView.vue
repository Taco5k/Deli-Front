<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Drawer from '../components/Drawer.vue'
import Pager from '../components/Pager.vue'
import { api, type Paged } from '../lib/api'
import { auth } from '../lib/auth'
import { iqd } from '../lib/format'
import { toast, toastError } from '../lib/toast'
import { useQuery } from '../lib/useQuery'

type Item = {
  id: string
  name: string
  enName: string
  arName: string
  enMainDetails: string
  arMainDetails: string
  enDescription: string | null
  arDescription: string | null
  refNumber: string
  categoryId: string
  categoryName: string | null
  price: number
  salePrice: number | null
  saleEndDate: string | null
  availableQuantity: number
  isActive: boolean
  mainImage: string
  additionalInfo: Record<string, string>
}
type Category = { id: string; name: string }

// Uploads are turned off for demo accounts, so products pick from the bundled drawings.
const IMAGES = ['drill', 'cordless-drill', 'grinder', 'saw', 'pipe-wrench', 'pliers', 'hammer', 'adjustable-wrench', 'screwdrivers', 'tape', 'level', 'multimeter', 'shears', 'rake', 'helmet', 'gloves'].map(
  (n) => `/products/${n}.svg`,
)

const route = useRoute()
const router = useRouter()
const page = computed(() => Number(route.query.page ?? 1))
const category = computed(() => (route.query.category as string) || undefined)
const name = ref((route.query.q as string) ?? '')

const items = useQuery(
  () =>
    api<Paged<Item>>('/api/items', {
      query: { PageNumber: page.value, PageSize: 15, Name: (route.query.q as string) || undefined, CategoryId: category.value },
    }),
  [page, category, () => route.query.q],
)
const cats = useQuery(() => api<Paged<Category>>('/api/categories', { query: { PageNumber: 1, PageSize: 50 } }))

function setQuery(patch: Record<string, string | undefined>) {
  router.push({ query: { ...route.query, ...patch } })
}

// ----- create / edit -----
type Form = {
  id: string | null
  name: string
  arName: string
  refNumber: string
  categoryId: string
  price: number | null
  quantity: number | null
  mainDetails: string
  arMainDetails: string
  description: string
  arDescription: string
  mainImage: string
  isActive: boolean
  specs: { k: string; v: string }[]
}
const blank = (): Form => ({
  id: null,
  name: '',
  arName: '',
  refNumber: '',
  categoryId: '',
  price: null,
  quantity: 0,
  mainDetails: '',
  arMainDetails: '',
  description: '',
  arDescription: '',
  mainImage: IMAGES[0]!,
  isActive: true,
  specs: [{ k: '', v: '' }],
})
const form = reactive<Form>(blank())
const editing = ref(false)
const saving = ref(false)
const sale = reactive({ price: null as number | null, days: 7 })
const stock = ref<number | null>(null)
const current = ref<Item | null>(null)

function openNew() {
  Object.assign(form, blank())
  current.value = null
  editing.value = true
}
async function openEdit(row: Item) {
  try {
    const it = await api<Item>(`/api/items/${row.id}`)
    current.value = it
    Object.assign(form, {
      id: it.id,
      name: it.enName,
      arName: it.arName,
      refNumber: it.refNumber,
      categoryId: it.categoryId,
      price: it.price,
      quantity: null,
      mainDetails: it.enMainDetails,
      arMainDetails: it.arMainDetails,
      description: it.enDescription ?? '',
      arDescription: it.arDescription ?? '',
      mainImage: it.mainImage,
      isActive: it.isActive,
      specs: [...Object.entries(it.additionalInfo ?? {}).map(([k, v]) => ({ k, v })), { k: '', v: '' }],
    })
    stock.value = it.availableQuantity
    sale.price = null
    editing.value = true
  } catch (e) {
    toastError(e)
  }
}

async function save() {
  saving.value = true
  const body = {
    name: form.name,
    arName: form.arName,
    refNumber: form.refNumber,
    categoryId: form.categoryId,
    price: form.price,
    mainDetails: form.mainDetails,
    arMainDetails: form.arMainDetails,
    description: form.description,
    arDescription: form.arDescription,
    mainImage: form.mainImage,
    imaages: [form.mainImage],
    isActive: form.isActive,
    additionalInfo: Object.fromEntries(form.specs.filter((s) => s.k.trim() && s.v.trim()).map((s) => [s.k.trim(), s.v.trim()])),
  }
  try {
    if (form.id) await api(`/api/items/${form.id}`, { method: 'PUT', body })
    else await api('/api/items', { method: 'POST', body: { ...body, quantity: form.quantity ?? 0 } })
    toast(form.id ? 'Product saved.' : 'Product created.')
    editing.value = false
    await items.reload()
  } catch (e) {
    toastError(e)
  } finally {
    saving.value = false
  }
}

async function saveStock() {
  if (!form.id || stock.value == null) return
  try {
    await api('/api/inventorys/changeitemquantityinsideinventory', { method: 'PUT', body: { itemId: form.id, quantity: stock.value } })
    toast('Stock updated for your warehouse.')
    await items.reload()
  } catch (e) {
    toastError(e)
  }
}

async function startSale() {
  if (!form.id || !sale.price) return
  try {
    const now = Date.now()
    await api('/api/items/addsaletoitem', {
      method: 'POST',
      body: { itemId: form.id, salePrice: sale.price, startDate: new Date(now).toISOString(), endDate: new Date(now + sale.days * 86400000).toISOString() },
    })
    toast('Sale started.')
    editing.value = false
    await items.reload()
  } catch (e) {
    toastError(e)
  }
}
async function endSale() {
  if (!form.id) return
  try {
    await api(`/api/items/endcurrentsale${form.id}`, { method: 'PUT' })
    toast('Sale ended.')
    editing.value = false
    await items.reload()
  } catch (e) {
    toastError(e)
  }
}

const hasWarehouse = computed(() => !!auth.user?.inventoryId)
</script>

<template>
  <div>
    <div class="page-head">
      <h1 class="page-title">Products</h1>
      <button type="button" class="btn btn--accent" @click="openNew">New product</button>
    </div>

    <section class="panel">
      <form class="filters" role="search" @submit.prevent="setQuery({ q: name.trim() || undefined, page: undefined })">
        <label class="field">
          <span>Search</span>
          <input v-model="name" placeholder="Name">
        </label>
        <label class="field">
          <span>Category</span>
          <select :value="category ?? ''" @change="setQuery({ category: ($event.target as HTMLSelectElement).value || undefined, page: undefined })">
            <option value="">All</option>
            <option v-for="c in cats.data.value?.data" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </label>
        <button type="submit" class="btn btn--small">Search</button>
      </form>

      <p v-if="items.error.value" class="state state--error">{{ items.error.value }}</p>
      <div v-else-if="items.loading.value && !items.data.value" class="skeleton" style="height: 320px" />
      <p v-else-if="!items.data.value?.data.length" class="state">No products found.</p>
      <div v-else class="table-wrap">
        <table>
          <thead>
            <tr><th>Product</th><th>REF</th><th>Category</th><th class="num">Price</th><th class="num">Stock</th><th>Status</th></tr>
          </thead>
          <tbody>
            <tr v-for="i in items.data.value.data" :key="i.id" class="clickable" tabindex="0" @click="openEdit(i)" @keydown.enter="openEdit(i)">
              <td><span class="prod"><img :src="i.mainImage" alt="" width="32" height="32">{{ i.name }}</span></td>
              <td class="mono muted">{{ i.refNumber }}</td>
              <td class="muted">{{ cats.data.value?.data.find((c) => c.id === i.categoryId)?.name ?? '—' }}</td>
              <td class="num">
                <template v-if="i.salePrice">{{ iqd(i.salePrice) }} <s class="muted">{{ iqd(i.price) }}</s></template>
                <template v-else>{{ iqd(i.price) }}</template>
              </td>
              <td class="num" :class="{ low: i.availableQuantity < 30 }">{{ i.availableQuantity }}</td>
              <td>
                <span class="tag" :class="{ off: !i.isActive }">{{ i.isActive ? 'Live' : 'Hidden' }}</span>
                <span v-if="i.salePrice" class="tag sale">Sale</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <Pager v-if="items.data.value" :page="page" :pages="items.data.value.pagesCount" :total="items.data.value.totalCount" @go="(p) => setQuery({ page: String(p) })" />
    </section>

    <Drawer v-if="editing" :title="form.id ? 'Edit product' : 'New product'" @close="editing = false">
      <form id="product-form" class="grid" @submit.prevent="save">
        <label class="field"><span>Name (English)</span><input v-model="form.name" required></label>
        <label class="field"><span>Name (Arabic)</span><input v-model="form.arName" dir="rtl" required></label>
        <label class="field"><span>REF number</span><input v-model="form.refNumber" class="mono" required placeholder="PT-1050"></label>
        <label class="field">
          <span>Category</span>
          <select v-model="form.categoryId" required>
            <option value="" disabled>Choose…</option>
            <option v-for="c in cats.data.value?.data" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </label>
        <label class="field"><span>Price (IQD)</span><input v-model.number="form.price" type="number" min="0" step="250" required></label>
        <label v-if="!form.id" class="field"><span>Opening stock</span><input v-model.number="form.quantity" type="number" min="0"></label>
        <label class="field full"><span>Short details (English)</span><input v-model="form.mainDetails" required></label>
        <label class="field full"><span>Short details (Arabic)</span><input v-model="form.arMainDetails" dir="rtl" required></label>
        <label class="field full"><span>Description (English) <small>#hashtags become tags</small></span><textarea v-model="form.description" rows="2" required /></label>
        <label class="field full"><span>Description (Arabic)</span><textarea v-model="form.arDescription" rows="2" dir="rtl" required /></label>

        <fieldset class="full images">
          <legend class="field">Image</legend>
          <label v-for="img in IMAGES" :key="img" :class="{ on: form.mainImage === img }">
            <input v-model="form.mainImage" type="radio" :value="img" class="visually-hidden">
            <img :src="img" :alt="img.split('/').pop()?.replace('.svg', '')" width="40" height="40">
          </label>
        </fieldset>

        <fieldset class="full specs">
          <legend class="field">Specifications</legend>
          <div v-for="(s, i) in form.specs" :key="i" class="spec">
            <input v-model="s.k" placeholder="Power" aria-label="Spec name">
            <input v-model="s.v" placeholder="1050 W" aria-label="Spec value" class="mono">
            <button type="button" class="link-btn" :aria-label="`Remove ${s.k || 'row'}`" @click="form.specs.splice(i, 1)">Remove</button>
          </div>
          <button type="button" class="link-btn" @click="form.specs.push({ k: '', v: '' })">+ Add row</button>
        </fieldset>

        <label class="check full"><input v-model="form.isActive" type="checkbox"> Show in the store</label>
      </form>

      <template v-if="form.id && current">
        <section class="sub">
          <h3 class="panel-title">Stock</h3>
          <div v-if="hasWarehouse" class="inline">
            <label class="field"><span>In your warehouse</span><input v-model.number="stock" type="number" min="0"></label>
            <button type="button" class="btn btn--ghost btn--small" @click="saveStock">Update stock</button>
          </div>
          <p v-else class="muted small">{{ current.availableQuantity }} in stock across warehouses. Stock is changed by a warehouse's stock manager.</p>
        </section>

        <section class="sub">
          <h3 class="panel-title">Sale</h3>
          <div v-if="current.salePrice" class="inline">
            <p>On sale for <strong class="mono">{{ iqd(current.salePrice) }}</strong></p>
            <button type="button" class="btn btn--ghost btn--small" @click="endSale">End sale</button>
          </div>
          <div v-else class="inline">
            <label class="field"><span>Sale price</span><input v-model.number="sale.price" type="number" min="0" :max="current.price" step="250"></label>
            <label class="field"><span>For</span>
              <select v-model.number="sale.days"><option :value="3">3 days</option><option :value="7">7 days</option><option :value="30">30 days</option></select>
            </label>
            <button type="button" class="btn btn--ghost btn--small" :disabled="!sale.price || sale.price >= current.price" @click="startSale">Start sale</button>
          </div>
        </section>
      </template>

      <template #footer>
        <button type="button" class="btn btn--ghost" @click="editing = false">Cancel</button>
        <button type="submit" form="product-form" class="btn btn--accent" :disabled="saving">{{ form.id ? 'Save' : 'Create' }}</button>
      </template>
    </Drawer>
  </div>
</template>

<style scoped>
.prod {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
}
.prod img {
  background: var(--paper);
  padding: 3px;
}
td s {
  font-size: 11px;
  display: block;
}
.low {
  color: var(--warn);
  font-weight: 600;
}
.tag {
  font: 500 11px var(--mono);
  padding: 2px 6px;
  border: 1px solid var(--ok);
  color: var(--ok);
  margin-inline-end: 4px;
}
.tag.off {
  border-color: var(--steel);
  color: var(--steel);
}
.tag.sale {
  border-color: var(--accent);
  color: var(--accent);
}
.grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.full {
  grid-column: 1 / -1;
}
fieldset {
  border: 0;
  padding: 0;
  margin: 0;
}
legend {
  padding: 0;
  margin-bottom: 6px;
}
.images {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.images legend {
  width: 100%;
}
.images label {
  border: 1px solid var(--line);
  background: var(--paper);
  padding: 4px;
  cursor: pointer;
}
.images label.on {
  border: 2px solid var(--accent);
  padding: 3px;
}
.images label:focus-within {
  outline: 2px solid var(--ink);
}
.specs {
  display: grid;
  gap: 6px;
}
.spec {
  display: grid;
  grid-template-columns: 1fr 1fr auto;
  gap: 6px;
  align-items: center;
}
.spec input {
  height: 34px;
  border: 1px solid #bdbab1;
  padding: 0 8px;
  min-width: 0;
}
.specs > .link-btn {
  justify-self: start;
}
.check {
  display: flex;
  gap: 8px;
  align-items: center;
  font-weight: 600;
}
.check input {
  accent-color: var(--accent);
  width: 16px;
  height: 16px;
}
.sub {
  border-top: 1px solid var(--line);
  padding-top: 14px;
  display: grid;
  gap: 10px;
}
.inline {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: flex-end;
}
.inline .field {
  width: 150px;
}
.small {
  font-size: 12px;
}
th:first-child,
td:first-child {
  padding-inline-start: 14px;
}
</style>
