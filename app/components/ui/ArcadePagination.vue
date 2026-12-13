<script setup lang="ts">
const props = defineProps<{
  currentPage: number
  lastPage: number
}>()

const emit = defineEmits<{ change: [page: number] }>()

/** Compact page list: 1 … 4 5 6 … 20 */
const pages = computed<(number | '…')[]>(() => {
  const { currentPage, lastPage } = props
  const visible = new Set([1, lastPage, currentPage - 1, currentPage, currentPage + 1])
  const sorted = [...visible].filter(page => page >= 1 && page <= lastPage).sort((a, b) => a - b)

  return sorted.flatMap((page, index) => index > 0 && page - sorted[index - 1]! > 1 ? ['…' as const, page] : [page])
})
</script>

<template>
  <nav
    v-if="lastPage > 1"
    class="mt-10 flex flex-wrap items-center justify-center gap-2"
    aria-label="Paginación"
  >
    <button
      type="button"
      class="page-btn"
      :disabled="currentPage <= 1"
      aria-label="Página anterior"
      @click="emit('change', currentPage - 1)"
    >
      ‹
    </button>
    <template
      v-for="(page, index) in pages"
      :key="index"
    >
      <span
        v-if="page === '…'"
        class="px-1 text-ink-faint"
      >…</span>
      <button
        v-else
        type="button"
        class="page-btn"
        :class="{ 'page-btn--active': page === currentPage }"
        :aria-current="page === currentPage ? 'page' : undefined"
        @click="emit('change', page)"
      >
        {{ page }}
      </button>
    </template>
    <button
      type="button"
      class="page-btn"
      :disabled="currentPage >= lastPage"
      aria-label="Página siguiente"
      @click="emit('change', currentPage + 1)"
    >
      ›
    </button>
  </nav>
</template>

<style scoped>
@reference '~/assets/css/main.css';

.page-btn {
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  border: 1px solid var(--line);
  @apply grid h-10 min-w-10 place-items-center rounded-lg px-3 font-pixel text-[10px] text-ink-muted transition;
}

.page-btn:hover:not(:disabled) {
  @apply text-neon;
  border-color: color-mix(in oklab, var(--neon) 60%, transparent);
}

.page-btn:disabled {
  @apply opacity-40;
}

.page-btn--active {
  color: white;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  box-shadow: 0 0 14px color-mix(in oklab, var(--accent) 60%, transparent);
}
</style>
