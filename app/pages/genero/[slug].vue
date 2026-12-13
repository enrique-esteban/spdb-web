<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <GameListing
    kind="genres"
    :slug="String(route.params.slug)"
  />
</template>
