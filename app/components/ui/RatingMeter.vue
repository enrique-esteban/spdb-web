<script setup lang="ts">
/** Segmented "health bar" for a 0–100 IGDB rating, shown as x/10. */
const props = withDefaults(defineProps<{
  rating: number | null
  size?: 'sm' | 'lg'
  segments?: number
}>(), {
  size: 'sm',
  segments: 10,
})

const filledSegments = computed(() => props.rating == null ? 0 : Math.round((props.rating / 100) * props.segments))

const tone = computed(() => ratingTone(props.rating))
</script>

<template>
  <div
    class="flex items-center gap-2"
    role="meter"
    :aria-valuenow="rating ?? undefined"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-label="rating == null ? 'Sin valoración' : `Valoración ${ratingOutOfTen(rating)} sobre 10`"
  >
    <span
      class="font-pixel leading-none"
      :class="size === 'lg' ? 'text-xl' : 'text-[10px]'"
      :style="{ color: tone, textShadow: rating == null ? 'none' : `0 0 10px ${tone}` }"
    >{{ ratingOutOfTen(rating) }}</span>
    <div
      class="flex"
      :class="size === 'lg' ? 'gap-1' : 'gap-0.5'"
      aria-hidden="true"
    >
      <span
        v-for="segment in segments"
        :key="segment"
        class="skew-x-[-12deg] rounded-[1px]"
        :class="size === 'lg' ? 'h-4 w-2.5' : 'h-2 w-1.5'"
        :style="segment <= filledSegments
          ? { background: tone, boxShadow: `0 0 6px ${tone}` }
          : { background: 'rgb(255 255 255 / 0.1)' }"
      />
    </div>
  </div>
</template>
