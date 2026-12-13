<script setup lang="ts">
import { ACCENT_PRESETS, NEON_PRESETS } from '~/stores/theme'

const theme = useThemeStore()

useSeoMeta({ title: 'Apariencia' })
</script>

<template>
  <div class="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
    <header class="mb-10">
      <p class="mb-3 font-pixel text-[9px] uppercase text-neon">
        Options
      </p>
      <h1 class="text-3xl font-black uppercase sm:text-4xl">
        <span class="text-gradient">Apariencia</span>
      </h1>
      <p class="mt-2 max-w-xl text-sm text-ink-muted">
        Elige el color principal y el del neón. Se guarda en este navegador; más adelante se sincronizará con tu perfil.
      </p>
    </header>

    <div class="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div class="space-y-8">
        <fieldset>
          <legend class="mb-4 font-display text-xs font-bold uppercase tracking-[0.18em] text-ink-muted">
            Color principal
          </legend>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label
              v-for="preset in ACCENT_PRESETS"
              :key="preset.id"
              class="panel flex cursor-pointer items-center gap-3 rounded-xl p-3 transition has-[:checked]:border-white/40 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-neon"
            >
              <input
                type="radio"
                name="accent"
                class="sr-only"
                :value="preset.id"
                :checked="theme.preferences.accent === preset.id"
                @change="theme.setAccent(preset.id)"
              >
              <span
                class="size-8 shrink-0 rounded-lg"
                :style="{ background: `linear-gradient(135deg, ${preset.accent}, ${preset.accent2})` }"
                aria-hidden="true"
              />
              <span class="text-sm font-semibold">{{ preset.name }}</span>
              <span
                v-if="theme.preferences.accent === preset.id"
                class="ml-auto text-neon"
                aria-hidden="true"
              >✓</span>
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend class="mb-4 font-display text-xs font-bold uppercase tracking-[0.18em] text-ink-muted">
            Color del neón
          </legend>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <label
              v-for="preset in NEON_PRESETS"
              :key="preset.id"
              class="panel flex cursor-pointer items-center gap-3 rounded-xl p-3 transition has-[:checked]:border-white/40 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-neon"
            >
              <input
                type="radio"
                name="neon"
                class="sr-only"
                :value="preset.id"
                :checked="theme.preferences.neon === preset.id"
                @change="theme.setNeon(preset.id)"
              >
              <span
                class="size-8 shrink-0 rounded-full"
                :style="{ background: preset.color, boxShadow: `0 0 12px ${preset.color}` }"
                aria-hidden="true"
              />
              <span class="text-sm font-semibold">{{ preset.name }}</span>
              <span
                v-if="theme.preferences.neon === preset.id"
                class="ml-auto text-neon"
                aria-hidden="true"
              >✓</span>
            </label>
          </div>
        </fieldset>

        <button
          type="button"
          class="font-display text-[11px] font-bold uppercase tracking-widest text-ink-muted hover:text-neon"
          @click="theme.reset()"
        >
          Restablecer colores
        </button>
      </div>

      <aside aria-label="Vista previa">
        <UiGlassPanel class="space-y-6 p-6 lg:sticky lg:top-24">
          <p class="font-pixel text-[9px] uppercase text-ink-faint">
            Vista previa
          </p>
          <UiNeonFrame class="grid aspect-[3/4] place-items-center rounded-xl bg-surface">
            <span class="neon-text font-pixel text-lg">P1</span>
          </UiNeonFrame>
          <UiRatingMeter
            :rating="88"
            size="lg"
          />
          <div class="flex flex-wrap gap-3">
            <UiArcadeButton size="sm">
              Jugar
            </UiArcadeButton>
            <UiArcadeButton
              size="sm"
              variant="ghost"
            >
              Ficha
            </UiArcadeButton>
          </div>
        </UiGlassPanel>
      </aside>
    </div>
  </div>
</template>
