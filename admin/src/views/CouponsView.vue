<script setup lang="ts">
import { reactive, ref } from 'vue'
import Drawer from '../components/Drawer.vue'
import { api, type Paged } from '../lib/api'
import { date, iqd } from '../lib/format'
import { toast, toastError } from '../lib/toast'
import { useQuery } from '../lib/useQuery'

type Coupon = {
  id: string
  code: string
  discount: number
  isPercentage: boolean
  isFreeShipping: boolean
  expiryDate: string
  usageLimit: number
  usageCount: number
  isActive: boolean
}

const coupons = useQuery(() => api<Paged<Coupon>>('/api/coupons', { query: { PageNumber: 1, PageSize: 50 } }))

const inMonth = () => new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
const form = reactive({ code: '', kind: 'percent' as 'percent' | 'amount' | 'shipping', discount: 10, expiryDate: inMonth(), usageLimit: 100 })
const creating = ref(false)
const saving = ref(false)

const describe = (c: Coupon) => (c.isFreeShipping ? 'Free delivery' : c.isPercentage ? `${c.discount}% off` : `${iqd(c.discount)} off`)
const expired = (c: Coupon) => new Date(c.expiryDate) < new Date()

async function create() {
  saving.value = true
  try {
    await api('/api/coupons', {
      method: 'POST',
      body: {
        code: form.code.trim().toUpperCase(),
        discount: form.kind === 'shipping' ? 0 : form.discount,
        isPercentage: form.kind === 'percent',
        isFreeShipping: form.kind === 'shipping',
        expiryDate: new Date(form.expiryDate + 'T23:59:00').toISOString(),
        usageLimit: form.usageLimit,
        isAvailableForAllUsers: true,
      },
    })
    toast(`Coupon ${form.code.toUpperCase()} created.`)
    creating.value = false
    Object.assign(form, { code: '', kind: 'percent', discount: 10, expiryDate: inMonth(), usageLimit: 100 })
    await coupons.reload()
  } catch (e) {
    toastError(e)
  } finally {
    saving.value = false
  }
}

async function toggle(c: Coupon) {
  try {
    await api(`/api/coupons/${c.id}/activateordeactivate`, { method: 'PUT' })
    await coupons.reload()
  } catch (e) {
    toastError(e)
  }
}
</script>

<template>
  <div>
    <div class="page-head">
      <h1 class="page-title">Coupons</h1>
      <button type="button" class="btn btn--accent" @click="creating = true">New coupon</button>
    </div>

    <section class="panel">
      <p v-if="coupons.error.value" class="state state--error">{{ coupons.error.value }}</p>
      <div v-else-if="coupons.loading.value && !coupons.data.value" class="skeleton" style="height: 200px" />
      <p v-else-if="!coupons.data.value?.data.length" class="state">No coupons yet. Create one for the next campaign.</p>
      <div v-else class="table-wrap">
        <table>
          <thead><tr><th>Code</th><th>Gives</th><th>Expires</th><th class="num">Used</th><th>Status</th><th /></tr></thead>
          <tbody>
            <tr v-for="c in coupons.data.value.data" :key="c.id">
              <td class="mono code">{{ c.code }}</td>
              <td>{{ describe(c) }}</td>
              <td :class="{ muted: !expired(c), bad: expired(c) }">{{ date(c.expiryDate) }}</td>
              <td class="num">{{ c.usageCount }} / {{ c.usageLimit }}</td>
              <td><span class="tag" :class="{ off: !c.isActive || expired(c) }">{{ expired(c) ? 'Expired' : c.isActive ? 'Active' : 'Paused' }}</span></td>
              <td class="num"><button type="button" class="btn btn--ghost btn--small" @click="toggle(c)">{{ c.isActive ? 'Pause' : 'Activate' }}</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <Drawer v-if="creating" title="New coupon" @close="creating = false">
      <form id="coupon-form" class="grid" @submit.prevent="create">
        <label class="field"><span>Code</span><input v-model="form.code" class="mono" required pattern="[A-Za-z0-9]{3,20}" placeholder="RAMADAN10"></label>
        <fieldset class="field">
          <legend>Gives</legend>
          <label class="radio"><input v-model="form.kind" type="radio" value="percent"> Percent off</label>
          <label class="radio"><input v-model="form.kind" type="radio" value="amount"> Fixed amount off (IQD)</label>
          <label class="radio"><input v-model="form.kind" type="radio" value="shipping"> Free delivery</label>
        </fieldset>
        <label v-if="form.kind !== 'shipping'" class="field">
          <span>{{ form.kind === 'percent' ? 'Percent' : 'Amount (IQD)' }}</span>
          <input v-model.number="form.discount" type="number" :min="1" :max="form.kind === 'percent' ? 90 : undefined" required>
        </label>
        <label class="field"><span>Expires on</span><input v-model="form.expiryDate" type="date" required></label>
        <label class="field"><span>Usage limit</span><input v-model.number="form.usageLimit" type="number" min="1" required></label>
      </form>
      <template #footer>
        <button type="button" class="btn btn--ghost" @click="creating = false">Cancel</button>
        <button type="submit" form="coupon-form" class="btn btn--accent" :disabled="saving">Create</button>
      </template>
    </Drawer>
  </div>
</template>

<style scoped>
.code {
  font-weight: 500;
  letter-spacing: 0.04em;
}
.bad {
  color: var(--accent);
}
.tag {
  font: 500 11px var(--mono);
  padding: 2px 6px;
  border: 1px solid var(--ok);
  color: var(--ok);
}
.tag.off {
  border-color: var(--steel);
  color: var(--steel);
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
legend {
  padding: 0;
  margin-bottom: 6px;
}
.radio {
  display: flex;
  gap: 8px;
  align-items: center;
  font-weight: 400;
  padding: 3px 0;
}
.field .radio input {
  width: 18px;
  height: 18px;
  flex: none;
  accent-color: var(--accent);
}
th:first-child,
td:first-child {
  padding-inline-start: 14px;
}
</style>
