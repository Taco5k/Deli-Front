<script setup lang="ts">
const { t } = useLocale()
const route = useRoute()
const { login } = useAuth()
const cart = useCart()

const DEMO = { email: 'customer@example.com', password: 'demo1234', name: 'Ali Hussein' }

const email = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await login(email.value.trim(), password.value)
    await cart.refresh()
    await navigateTo((route.query.next as string) || '/')
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

function useDemo() {
  email.value = DEMO.email
  password.value = DEMO.password
}

useSeoMeta({ title: () => `${t('signIn')} · ${t('brand')}`, robots: 'noindex' })
</script>

<template>
  <AuthCard :title="t('signInTitle')">
    <form class="form" novalidate @submit.prevent="submit">
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <label class="field">
        <span>{{ t('email') }}</span>
        <input v-model="email" type="email" autocomplete="email" required>
      </label>
      <label class="field">
        <span>{{ t('password') }}</span>
        <input v-model="password" type="password" autocomplete="current-password" required>
      </label>
      <button type="submit" class="btn btn--accent" :disabled="loading || !email || !password">{{ t('signIn') }}</button>
    </form>
    <p class="alt">
      {{ t('noAccount') }} <NuxtLink :to="{ path: '/register', query: route.query }" class="text-link">{{ t('createAccount') }}</NuxtLink>
    </p>

    <template #side>
      <div class="demo">
        <p class="demo__label mono">{{ t('demoAccounts') }}</p>
        <p class="demo__note">{{ t('demoNote') }}</p>
        <dl class="mono">
          <div><dt>{{ t('email') }}</dt><dd>{{ DEMO.email }}</dd></div>
          <div><dt>{{ t('password') }}</dt><dd>{{ DEMO.password }}</dd></div>
        </dl>
        <button type="button" class="btn btn--ghost" @click="useDemo">{{ t('useThis') }}</button>
      </div>
    </template>
  </AuthCard>
</template>

<style scoped>
.form {
  display: grid;
  gap: 16px;
}
.alt {
  font-size: 14px;
  color: var(--steel);
}
.demo {
  background: var(--paper);
  border-inline-start: 6px solid var(--accent);
  padding: 22px;
  display: grid;
  gap: 12px;
}
.demo__label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--accent);
  font-weight: 500;
}
.demo__note {
  font-size: 14px;
  color: var(--ink-2);
}
dl {
  margin: 0;
  display: grid;
  gap: 6px;
  font-size: 14px;
}
dl div {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid var(--line);
  padding-bottom: 6px;
}
dt {
  color: var(--steel);
}
dd {
  margin: 0;
}
.demo .btn {
  justify-self: start;
}
</style>
