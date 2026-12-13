<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <GameListing
    kind="franchises"
    :slug="String(route.params.slug)"
  />
</template>
