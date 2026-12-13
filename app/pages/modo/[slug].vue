<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <GameListing
    kind="game-modes"
    :slug="String(route.params.slug)"
  />
</template>
