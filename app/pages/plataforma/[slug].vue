<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <GameListing
    kind="platforms"
    :slug="String(route.params.slug)"
  />
</template>
