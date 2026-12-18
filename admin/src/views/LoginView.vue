<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '../lib/api'
import { auth } from '../lib/auth'

const route = useRoute()
const router = useRouter()

const DEMOS = [
  { role: 'Super admin', email: 'admin@example.com', password: '12345678', note: 'Everything, all warehouses' },
  { role: 'Stock manager', email: 'stock@example.com', password: 'demo1234', note: 'Baghdad warehouse' },
]

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const res = await api<{ token: string; id: string; fullName: string; email: string; userType: number; inventoryId: string | null }>('/api/login', {
      method: 'POST',
      body: { email: email.value.trim(), password: password.value },
    })
    if (res.userType !== 2) {
      error.value = 'This account is a customer account. Use the store to sign in.'
      return
    }
    auth.set(res.token, { id: res.id, fullName: res.fullName, email: res.email, userType: res.userType, inventoryId: res.inventoryId })
    router.push((route.query.next as string) || '/')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not sign in.'
  } finally {
    loading.value = false
  }
}

function fill(d: (typeof DEMOS)[number]) {
  email.value = d.email
  password.value = d.password
}
</script>

<template>
  <div class="login">
    <section class="card">
      <p class="brand"><span class="brand__mark" aria-hidden="true"><span /></span>DELI <small>Admin</small></p>
      <h1 class="page-title">Sign in</h1>
      <form @submit.prevent="submit">
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <label class="field">
          <span>Email</span>
          <input v-model="email" type="email" autocomplete="username" required>
        </label>
        <label class="field">
          <span>Password</span>
          <input v-model="password" type="password" autocomplete="current-password" required>
        </label>
        <button type="submit" class="btn btn--accent" :disabled="loading">Sign in</button>
      </form>
    </section>

    <aside class="demos" aria-labelledby="demo-h">
      <h2 id="demo-h" class="panel-title">Demo accounts</h2>
      <p class="muted">This is a portfolio demo. Data resets every night, and demo accounts can't change passwords.</p>
      <button v-for="d in DEMOS" :key="d.email" type="button" class="demo" @click="fill(d)">
        <strong>{{ d.role }}</strong>
        <span class="muted">{{ d.note }}</span>
        <span class="mono">{{ d.email }} · {{ d.password }}</span>
      </button>
    </aside>
  </div>
</template>

<style scoped>
.login {
  min-height: 100vh;
  display: grid;
  align-content: center;
  justify-content: center;
  gap: 20px;
  padding: 24px 16px;
  grid-template-columns: minmax(0, 420px);
}
.card {
  background: var(--white);
  border: 2px solid var(--ink);
  padding: 28px;
  display: grid;
  gap: 18px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font: 800 24px/1 var(--display);
}
.brand small {
  font: 500 11px/1 var(--mono);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--accent);
}
.brand__mark {
  width: 22px;
  height: 22px;
  background: var(--accent);
  display: grid;
  place-items: center;
}
.brand__mark span {
  width: 9px;
  height: 9px;
  background: var(--white);
}
form {
  display: grid;
  gap: 14px;
}
.error {
  background: #fdecec;
  border-inline-start: 4px solid var(--accent);
  padding: 10px 12px;
}
.demos {
  display: grid;
  gap: 10px;
}
.demo {
  display: grid;
  gap: 2px;
  text-align: start;
  background: var(--white);
  border: 1px solid var(--line);
  border-inline-start: 4px solid var(--accent);
  padding: 12px 14px;
}
.demo:hover {
  border-color: var(--ink);
  border-inline-start-color: var(--accent);
}
.demo .mono {
  font-size: 12px;
  margin-top: 4px;
}
@media (min-width: 900px) {
  .login {
    grid-template-columns: 420px 340px;
    gap: 40px;
    align-items: center;
  }
}
</style>
