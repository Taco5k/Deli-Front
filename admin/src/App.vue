<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { auth } from './lib/auth'
import { toasts } from './lib/toast'

const route = useRoute()
const router = useRouter()
const showShell = computed(() => !route.meta.public)
const menuOpen = ref(false)
watch(() => route.fullPath, () => (menuOpen.value = false))

const nav = [
  { to: '/', label: 'Overview' },
  { to: '/orders', label: 'Orders' },
  { to: '/products', label: 'Products' },
  { to: '/categories', label: 'Categories' },
  { to: '/coupons', label: 'Coupons' },
  { to: '/customers', label: 'Customers' },
]

function signOut() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <div v-if="showShell" class="shell">
    <header class="topbar">
      <RouterLink to="/" class="brand"><span class="brand__mark" aria-hidden="true"><span /></span>DELI <small>Admin</small></RouterLink>
      <button type="button" class="menu-btn" :aria-expanded="menuOpen" aria-controls="sidenav" @click="menuOpen = !menuOpen">Menu</button>
    </header>
    <nav id="sidenav" class="side" :class="{ open: menuOpen }" aria-label="Main">
      <RouterLink to="/" class="brand brand--side"><span class="brand__mark" aria-hidden="true"><span /></span>DELI <small>Admin</small></RouterLink>
      <ul>
        <li v-for="n in nav" :key="n.to">
          <RouterLink :to="n.to" :class="{ active: n.to === '/' ? route.path === '/' : route.path.startsWith(n.to) }">{{ n.label }}</RouterLink>
        </li>
      </ul>
      <div class="side__user">
        <p>{{ auth.user?.fullName }}</p>
        <p class="mono small">{{ auth.user?.email }}</p>
        <button type="button" class="link-btn" @click="signOut">Sign out</button>
      </div>
    </nav>
    <main class="main">
      <RouterView />
    </main>
  </div>
  <RouterView v-else />

  <div class="toasts" role="status" aria-live="polite">
    <p v-for="t in toasts" :key="t.id" class="toast" :class="{ error: t.error }">{{ t.text }}</p>
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
}
.topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 56px;
  padding: 0 16px;
  background: var(--ink);
  color: var(--white);
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font: 800 26px/1 var(--display);
  text-decoration: none;
  color: var(--white);
}
.brand small {
  font: 500 11px/1 var(--mono);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--accent-light);
}
.brand__mark {
  width: 24px;
  height: 24px;
  background: var(--accent);
  display: grid;
  place-items: center;
}
.brand__mark span {
  width: 10px;
  height: 10px;
  background: var(--white);
}
.brand--side {
  display: none;
}
.menu-btn {
  background: none;
  border: 1px solid #55534d;
  color: var(--white);
  padding: 6px 12px;
}
.side {
  display: none;
  background: var(--ink);
  color: #cfccc3;
  padding: 8px 16px 20px;
}
.side.open {
  display: block;
}
.side ul {
  list-style: none;
  margin: 0;
  padding: 0;
}
.side ul a {
  display: block;
  padding: 10px 12px;
  text-decoration: none;
  border-inline-start: 3px solid transparent;
  font-weight: 600;
}
.side ul a:hover {
  color: var(--white);
}
.side ul a.active {
  color: var(--white);
  border-color: var(--accent);
  background: #2a2a27;
}
.side__user {
  margin-top: 20px;
  padding: 16px 12px 0;
  border-top: 1px solid #3a3a36;
  display: grid;
  gap: 4px;
}
.side__user p:first-child {
  color: var(--white);
  font-weight: 600;
}
.side__user .link-btn {
  justify-self: start;
  color: var(--accent-light);
  margin-top: 6px;
}
.small {
  font-size: 12px;
}
.main {
  padding: 20px 16px 48px;
  min-width: 0;
}
@media (min-width: 960px) {
  .shell {
    display: grid;
    grid-template-columns: 232px 1fr;
  }
  .topbar {
    display: none;
  }
  .side,
  .side.open {
    display: flex;
    flex-direction: column;
    position: sticky;
    top: 0;
    height: 100vh;
    padding: 24px 16px;
  }
  .brand--side {
    display: flex;
    margin: 0 0 28px 12px;
  }
  .side__user {
    margin-top: auto;
  }
  .main {
    padding: 32px 40px 64px;
  }
}
.toasts {
  position: fixed;
  bottom: 16px;
  right: 16px;
  left: 16px;
  display: grid;
  justify-items: end;
  gap: 8px;
  z-index: 100;
  pointer-events: none;
}
.toast {
  background: var(--ink);
  color: var(--white);
  padding: 12px 16px;
  border-inline-start: 6px solid #2f9e44;
  max-width: 420px;
}
.toast.error {
  border-color: var(--accent-light);
}
</style>
