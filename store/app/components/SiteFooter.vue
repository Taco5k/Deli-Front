<script setup lang="ts">
import type { Settings } from '~/utils/types'

const { t, locale } = useLocale()
const { data: s } = useApi<Settings>('/api/appsettings/getmyappsetting', { key: 'settings' })
const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="wrap footer__grid">
      <div class="footer__about">
        <p class="footer__brand">{{ t('brand') }}</p>
        <p>{{ t('footerAbout') }}</p>
      </div>
      <div>
        <h2 class="footer__h">{{ t('contact') }}</h2>
        <ul>
          <li v-if="s?.deliPhoneNumber" class="mono" dir="ltr">{{ s.deliPhoneNumber }}</li>
          <li v-if="s?.deliEmail">{{ s.deliEmail }}</li>
          <li v-if="s?.deliAddress">{{ s.deliAddress }}</li>
        </ul>
      </div>
      <div>
        <h2 class="footer__h">{{ t('shop') }}</h2>
        <ul>
          <li><NuxtLink to="/products">{{ t('latest') }}</NuxtLink></li>
          <li><NuxtLink to="/products?sale=1">{{ t('onSale') }}</NuxtLink></li>
          <li><NuxtLink to="/kits">{{ t('bundles') }}</NuxtLink></li>
        </ul>
      </div>
      <div>
        <h2 class="footer__h">{{ t('help') }}</h2>
        <ul>
          <li><NuxtLink to="/#faq">{{ t('delivery') }}</NuxtLink></li>
          <li><NuxtLink to="/#faq">{{ t('warranty') }}</NuxtLink></li>
        </ul>
      </div>
    </div>
    <div class="wrap footer__base">
      <span class="mono">© {{ year }} {{ t('brand') }}</span>
      <span :lang="locale">{{ t('demo') }}</span>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: var(--ink);
  color: #cfccc3;
  margin-top: 96px;
  padding-top: 56px;
  font-size: 14px;
}
.footer__grid {
  display: grid;
  gap: 36px;
  grid-template-columns: 1fr 1fr;
}
.footer__about {
  grid-column: 1 / -1;
  max-width: 360px;
}
.footer__brand {
  font: 800 30px/1 var(--display);
  color: var(--accent-light);
  text-transform: uppercase;
  margin-bottom: 12px;
}
.footer__h {
  font: 600 13px/1 var(--mono);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--white);
  margin-bottom: 14px;
}
ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}
a:hover {
  color: var(--accent-light);
}
.footer__base {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  margin-top: 48px;
  padding-top: 18px;
  padding-bottom: 28px;
  border-top: 1px solid #3a3a36;
  color: #8f8c84;
  font-size: 12px;
}
@media (min-width: 860px) {
  .footer__grid {
    grid-template-columns: 2fr 1fr 1fr 1fr;
  }
  .footer__about {
    grid-column: auto;
  }
}
</style>
