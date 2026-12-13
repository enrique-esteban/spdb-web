<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const isNotFound = computed(() => props.error.statusCode === 404)

useHead({ title: isNotFound.value ? 'Game over' : 'Error' })
</script>

<template>
  <NuxtLayout>
    <section class="relative isolate grid min-h-[70dvh] place-items-center overflow-hidden px-4 text-center">
      <div
        class="grid-floor absolute inset-x-0 bottom-0 -z-10 h-1/2 opacity-40"
        aria-hidden="true"
      />
      <div>
        <p class="font-pixel text-[10px] uppercase text-ink-faint">
          Error {{ error.statusCode }}
        </p>
        <h1 class="neon-text neon-flicker mt-6 font-pixel text-3xl leading-relaxed sm:text-5xl">
          {{ isNotFound ? 'GAME OVER' : 'SYSTEM ERROR' }}
        </h1>
        <p class="mx-auto mt-6 max-w-md text-ink-muted">
          {{ isNotFound ? 'Este nivel no existe o ha sido eliminado del cartucho.' : error.statusMessage || 'Algo ha fallado. Inténtalo de nuevo.' }}
        </p>
        <div class="mt-10 flex justify-center">
          <UiArcadeButton @click="clearError({ redirect: '/' })">
            Insert coin · Volver
          </UiArcadeButton>
        </div>
      </div>
    </section>
  </NuxtLayout>
</template>
