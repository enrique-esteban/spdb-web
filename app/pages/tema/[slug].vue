<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <GameListing
    kind="themes"
    :slug="String(route.params.slug)"
  />
</template>
