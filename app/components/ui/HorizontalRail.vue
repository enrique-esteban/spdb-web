<script setup lang="ts">
/** Steam-like horizontally scrollable row with snap and arrow buttons on desktop. */
defineProps<{ label: string }>()

const root = ref<HTMLElement | null>(null)
const track = ref<HTMLElement | null>(null)
/** Arrow centre line; aligned with the first `[data-rail-anchor]` (e.g. a cover) when present. */
const arrowTop = ref('50%')

function alignArrows(): void {
  const anchor = track.value?.querySelector<HTMLElement>('[data-rail-anchor]')
  if (!root.value || !anchor) {
    arrowTop.value = '50%'
    return
  }
  const rootTop = root.value.getBoundingClientRect().top
  const { top, height } = anchor.getBoundingClientRect()
  arrowTop.value = `${top - rootTop + height / 2}px`
}

function scrollByPage(direction: 1 | -1): void {
  if (!track.value) {
    return
  }
  track.value.scrollBy({ left: direction * track.value.clientWidth * 0.85, behavior: 'smooth' })
}
</script>

<template>
  <div
    ref="root"
    class="group/rail relative"
    @pointerenter="alignArrows"
    @focusin="alignArrows"
  >
    <div
      ref="track"
      class="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pt-2 pb-4"
      role="region"
      :aria-label="label"
      tabindex="0"
    >
      <slot />
    </div>
    <button
      v-for="direction in ([-1, 1] as const)"
      :key="direction"
      type="button"
      class="glass absolute z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full text-lg opacity-0 transition group-hover/rail:opacity-100 focus-visible:opacity-100 md:grid"
      :class="direction === -1 ? '-left-5' : '-right-5'"
      :style="{ top: arrowTop }"
      :aria-label="direction === -1 ? 'Anterior' : 'Siguiente'"
      @click="scrollByPage(direction)"
    >
      {{ direction === -1 ? '‹' : '›' }}
    </button>
  </div>
</template>
