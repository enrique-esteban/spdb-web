<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'neon' | 'accent' | 'gold' | 'muted' }>(), { tone: 'neon' })
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-[3px] border px-1.5 py-1 font-pixel text-[8px] leading-none uppercase"
    :class="{
      'border-neon/50 bg-neon/10 text-neon': tone === 'neon',
      'border-accent/50 bg-accent/15 text-ink': tone === 'accent',
      'border-gold/50 bg-gold/10 text-gold': tone === 'gold',
      'border-line bg-white/5 text-ink-muted': tone === 'muted',
    }"
  ><slot /></span>
</template>
