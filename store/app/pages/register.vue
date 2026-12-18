<script setup lang="ts">
const { t } = useLocale()
const route = useRoute()
const { login } = useAuth()

const form = reactive({ fullName: '', email: '', password: '' })
const otp = ref('')
const step = ref<'form' | 'otp'>('form')
const error = ref('')
const loading = ref(false)

async function finish() {
  await login(form.email.trim(), form.password)
  await useCart().refresh()
  await navigateTo((route.query.next as string) || '/')
}

async function submit() {
  error.value = ''
  loading.value = true
  try {
    const user = await api<{ otpRequired: boolean }>('/api/register', { method: 'POST', body: { ...form, email: form.email.trim() } })
    // The API can skip the email code (Auth:SkipEmailOtp) when no mail server is configured, as on the demo.
    if (user?.otpRequired) step.value = 'otp'
    else await finish()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

async function verify() {
  error.value = ''
  loading.value = true
  try {
    await api('/api/auth/otpverification', { method: 'POST', query: { email: form.email.trim(), otp: otp.value.trim() } })
    await finish()
  } catch (e) {
    error.value = (e as Error).message
  } finally {
    loading.value = false
  }
}

useSeoMeta({ title: () => `${t('createAccount')} · ${t('brand')}`, robots: 'noindex' })
</script>

<template>
  <AuthCard :title="step === 'form' ? t('createAccount') : t('otpTitle')">
    <form v-if="step === 'form'" class="form" @submit.prevent="submit">
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <label class="field">
        <span>{{ t('fullName') }}</span>
        <input v-model="form.fullName" autocomplete="name" required minlength="3">
      </label>
      <label class="field">
        <span>{{ t('email') }}</span>
        <input v-model="form.email" type="email" autocomplete="email" required>
      </label>
      <label class="field">
        <span>{{ t('password') }}</span>
        <input v-model="form.password" type="password" autocomplete="new-password" required minlength="8">
      </label>
      <button type="submit" class="btn btn--accent" :disabled="loading">{{ t('register') }}</button>
      <p class="alt">
        {{ t('haveAccount') }} <NuxtLink :to="{ path: '/login', query: route.query }" class="text-link">{{ t('signIn') }}</NuxtLink>
      </p>
    </form>

    <form v-else class="form" @submit.prevent="verify">
      <p>{{ t('otpNote', { email: form.email }) }}</p>
      <p v-if="error" class="form-error" role="alert">{{ error }}</p>
      <label class="field">
        <span>{{ t('otp') }}</span>
        <input v-model="otp" class="mono" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required>
      </label>
      <button type="submit" class="btn btn--accent" :disabled="loading">{{ t('verify') }}</button>
    </form>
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
</style>
