<script setup lang="ts">
defineProps<{ title: string; note?: string; to?: string; index?: string }>()
const { t } = useLocale()
</script>

<template>
  <div class="head">
    <div>
      <p v-if="index" class="head__index mono">{{ index }}</p>
      <h2 class="head__title">{{ title }}</h2>
      <p v-if="note" class="head__note">{{ note }}</p>
    </div>
    <NuxtLink v-if="to" :to="to" class="head__link">{{ t('viewAll') }} <span aria-hidden="true" class="arrow">→</span></NuxtLink>
  </div>
</template>

<style scoped>
.head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
  padding-bottom: 14px;
  border-bottom: 2px solid var(--ink);
}
.head__index {
  font-size: 12px;
  color: var(--steel);
  margin-bottom: 6px;
}
.head__title {
  font-size: clamp(30px, 5vw, 44px);
  text-transform: uppercase;
}
[dir='rtl'] .head__title {
  font-size: clamp(24px, 4vw, 34px);
}
.head__note {
  color: var(--steel);
  margin-top: 8px;
  font-size: 14px;
}
.head__link {
  font-weight: 600;
  white-space: nowrap;
  font-size: 14px;
}
.head__link:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
[dir='rtl'] .arrow {
  display: inline-block;
  transform: scaleX(-1);
}
</style>
