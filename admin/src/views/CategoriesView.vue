<script setup lang="ts">
import { reactive, ref } from 'vue'
import Drawer from '../components/Drawer.vue'
import { api, type Paged } from '../lib/api'
import { toast, toastError } from '../lib/toast'
import { useQuery } from '../lib/useQuery'

type Category = { id: string; enName: string; arName: string; enDescription: string | null; arDescription: string | null; image: string | null; numOfItems: number | null }

const cats = useQuery(() => api<Paged<Category>>('/api/categories', { query: { PageNumber: 1, PageSize: 50 } }))

const IMAGES = ['drill', 'pliers', 'tape', 'shears', 'helmet', 'multimeter', 'hammer', 'saw'].map((n) => `/products/${n}.svg`)
const form = reactive({ id: null as string | null, name: '', arName: '', description: '', arDescription: '', image: IMAGES[0]! })
const editing = ref(false)
const saving = ref(false)
const confirmDelete = ref(false)

function open(c?: Category) {
  confirmDelete.value = false
  Object.assign(
    form,
    c
      ? { id: c.id, name: c.enName, arName: c.arName, description: c.enDescription ?? '', arDescription: c.arDescription ?? '', image: c.image ?? IMAGES[0] }
      : { id: null, name: '', arName: '', description: '', arDescription: '', image: IMAGES[0] },
  )
  editing.value = true
}

async function save() {
  saving.value = true
  try {
    const { id, ...body } = form
    if (id) await api(`/api/categories/${id}`, { method: 'PUT', body })
    else await api('/api/categories', { method: 'POST', body })
    toast(id ? 'Category saved.' : 'Category created.')
    editing.value = false
    await cats.reload()
  } catch (e) {
    toastError(e)
  } finally {
    saving.value = false
  }
}

async function remove() {
  if (!form.id) return
  try {
    await api(`/api/categories/${form.id}`, { method: 'DELETE' })
    toast('Category deleted.')
    editing.value = false
    await cats.reload()
  } catch (e) {
    toastError(e)
  }
}
</script>

<template>
  <div>
    <div class="page-head">
      <h1 class="page-title">Categories</h1>
      <button type="button" class="btn btn--accent" @click="open()">New category</button>
    </div>

    <p v-if="cats.error.value" class="panel state state--error">{{ cats.error.value }}</p>
    <div v-else-if="cats.loading.value && !cats.data.value" class="skeleton" style="height: 200px" />
    <p v-else-if="!cats.data.value?.data.length" class="panel state">No categories yet.</p>
    <ul v-else class="cards">
      <li v-for="c in [...cats.data.value.data].reverse()" :key="c.id">
        <button type="button" class="card" @click="open(c)">
          <img :src="c.image ?? ''" alt="" width="56" height="56">
          <span class="card__name">{{ c.enName }}</span>
          <span class="muted" dir="rtl">{{ c.arName }}</span>
          <span class="mono muted small">{{ c.numOfItems ?? 0 }} products</span>
        </button>
      </li>
    </ul>

    <Drawer v-if="editing" :title="form.id ? 'Edit category' : 'New category'" @close="editing = false">
      <form id="cat-form" class="grid" @submit.prevent="save">
        <label class="field"><span>Name (English)</span><input v-model="form.name" required></label>
        <label class="field"><span>Name (Arabic)</span><input v-model="form.arName" dir="rtl" required></label>
        <label class="field"><span>Description (English)</span><textarea v-model="form.description" rows="2" /></label>
        <label class="field"><span>Description (Arabic)</span><textarea v-model="form.arDescription" rows="2" dir="rtl" /></label>
        <fieldset class="images">
          <legend class="field">Image</legend>
          <label v-for="img in IMAGES" :key="img" :class="{ on: form.image === img }">
            <input v-model="form.image" type="radio" :value="img" class="visually-hidden">
            <img :src="img" :alt="img.split('/').pop()?.replace('.svg', '')" width="40" height="40">
          </label>
        </fieldset>
      </form>
      <div v-if="form.id" class="danger">
        <button v-if="!confirmDelete" type="button" class="link-btn" @click="confirmDelete = true">Delete this category</button>
        <template v-else>
          <p>Delete “{{ form.name }}”? Its products stay but lose their category.</p>
          <button type="button" class="btn btn--accent btn--small" @click="remove">Yes, delete</button>
        </template>
      </div>
      <template #footer>
        <button type="button" class="btn btn--ghost" @click="editing = false">Cancel</button>
        <button type="submit" form="cat-form" class="btn btn--accent" :disabled="saving">Save</button>
      </template>
    </Drawer>
  </div>
</template>

<style scoped>
.cards {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
}
.card {
  width: 100%;
  display: grid;
  gap: 4px;
  justify-items: start;
  text-align: start;
  background: var(--white);
  border: 1px solid var(--line);
  padding: 16px;
}
.card:hover {
  border-color: var(--ink);
}
.card img {
  background: var(--paper);
  padding: 6px;
  margin-bottom: 8px;
}
.card__name {
  font-weight: 600;
}
.small {
  font-size: 12px;
}
.grid {
  display: grid;
  gap: 14px;
}
fieldset {
  border: 0;
  padding: 0;
  margin: 0;
}
.images {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.images legend {
  width: 100%;
  margin-bottom: 6px;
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
.danger {
  border-top: 1px solid var(--line);
  padding-top: 14px;
  display: grid;
  gap: 10px;
  justify-items: start;
}
.danger .link-btn {
  color: var(--accent);
}
</style>
