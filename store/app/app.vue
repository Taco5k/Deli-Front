<script setup lang="ts">
const { locale, dir } = useLocale()
useHead({ htmlAttrs: { lang: locale, dir } })
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
