<script setup lang="ts">
const theme = useThemeStore()
const { siteName } = useAppConfig()

// Rendered on the server too, so the user's colours are there on first paint.
useHead({
  htmlAttrs: { style: () => theme.cssVariables },
  titleTemplate: title => title ? `${title} · ${siteName}` : siteName,
})
</script>

<template>
  <NuxtLayout>
    <NuxtLoadingIndicator color="var(--neon)" />
    <NuxtPage />
  </NuxtLayout>
</template>
