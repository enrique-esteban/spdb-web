<script setup lang="ts">
import type { GameDetail, ReviewInput } from '~/types/api'

/** The signed-in player's own score (1–10) and optional written review of a game. */
const props = defineProps<{ game: Pick<GameDetail, 'slug' | 'name'> }>()
const emit = defineEmits<{ changed: [] }>()

const SCORES = Array.from({ length: 10 }, (_, index) => index + 1)
const BODY_MIN_LENGTH = 20

const { data: myReview } = await useMyReview(() => props.game.slug)

const score = ref<number | null>(null)
const title = ref('')
const body = ref('')
const errors = ref<FormErrors>({ message: null, fields: {} })
const status = ref<'idle' | 'saving' | 'saved' | 'deleted'>('idle')

/** Fills the form with the saved review (or clears it). */
watch(myReview, (review) => {
  score.value = review?.score ?? null
  title.value = review?.title ?? ''
  body.value = review?.body ?? ''
}, { immediate: true })

const scoreTone = computed(() => ratingTone(score.value == null ? null : score.value * 10))
const isWritingReview = computed(() => title.value.trim() !== '' || body.value.trim() !== '')

async function submit(): Promise<void> {
  if (score.value == null) {
    errors.value = { message: null, fields: { score: 'Elige una nota del 1 al 10.' } }

    return
  }

  const review: ReviewInput = {
    score: score.value,
    title: isWritingReview.value ? title.value.trim() : null,
    body: isWritingReview.value ? body.value.trim() : null,
  }

  status.value = 'saving'
  errors.value = { message: null, fields: {} }
  try {
    myReview.value = await saveReview(props.game.slug, review)
    status.value = 'saved'
    emit('changed')
  }
  catch (error) {
    errors.value = formErrors(error)
    status.value = 'idle'
  }
}

async function remove(): Promise<void> {
  status.value = 'saving'
  errors.value = { message: null, fields: {} }
  try {
    await deleteReview(props.game.slug)
    myReview.value = null
    status.value = 'deleted'
    emit('changed')
  }
  catch (error) {
    errors.value = formErrors(error)
    status.value = 'idle'
  }
}
</script>

<template>
  <UiGlassPanel
    as="section"
    class="p-6 sm:p-8"
    aria-labelledby="my-review-title"
  >
    <header class="mb-6 flex flex-wrap items-baseline justify-between gap-3">
      <h3
        id="my-review-title"
        class="pixel-title text-xs sm:text-sm"
      >
        Tu valoración
      </h3>
      <UiPixelBadge
        v-if="myReview"
        tone="muted"
      >
        Guardada
      </UiPixelBadge>
    </header>

    <p
      v-if="errors.message"
      role="alert"
      class="mb-6 rounded-lg border border-accent/50 bg-accent/10 px-4 py-3 text-sm"
    >
      {{ errors.message }}
    </p>

    <form
      class="space-y-6"
      novalidate
      @submit.prevent="submit"
    >
      <fieldset :aria-describedby="errors.fields.score ? 'review-score-error' : undefined">
        <legend class="mb-3 font-display text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted">
          Nota
        </legend>
        <div class="flex flex-wrap items-center gap-4">
          <!-- Health-bar picker: every segment up to the chosen score lights up. -->
          <div class="flex gap-1">
            <label
              v-for="value in SCORES"
              :key="value"
              class="grid h-9 w-7 cursor-pointer skew-x-[-12deg] place-items-center rounded-[2px] font-pixel text-[8px] transition hover:-translate-y-0.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-neon sm:w-8"
              :style="score != null && value <= score
                ? { background: scoreTone, boxShadow: `0 0 8px ${scoreTone}`, color: 'var(--bg-deep)' }
                : { background: 'rgb(255 255 255 / 0.08)', color: 'var(--ink-faint)' }"
            >
              <input
                v-model="score"
                type="radio"
                name="review-score"
                class="sr-only"
                :value="value"
                :aria-label="`${value} sobre 10`"
              >
              <span
                class="skew-x-[12deg]"
                aria-hidden="true"
              >{{ value }}</span>
            </label>
          </div>
          <p
            class="font-pixel text-xl"
            :style="{ color: scoreTone, textShadow: score == null ? 'none' : `0 0 12px ${scoreTone}` }"
            aria-hidden="true"
          >
            {{ score ?? '–' }}<span class="text-[9px] text-ink-faint">/10</span>
          </p>
        </div>
        <p
          v-if="errors.fields.score"
          id="review-score-error"
          class="mt-2 text-xs text-accent"
          style="filter: brightness(1.35)"
        >
          {{ errors.fields.score }}
        </p>
      </fieldset>

      <div class="space-y-4">
        <p class="text-sm text-ink-muted">
          Reseña <span class="text-ink-faint">(opcional: si la escribes, pon título y texto)</span>
        </p>
        <UiFormField
          id="review-title"
          v-model="title"
          label="Título"
          :maxlength="120"
          :error="errors.fields.title"
        />
        <UiFormField
          id="review-body"
          v-model="body"
          label="Texto"
          :rows="5"
          :maxlength="5000"
          :hint="`Mínimo ${BODY_MIN_LENGTH} caracteres · ${body.trim().length}/5000`"
          :error="errors.fields.body"
        />
      </div>

      <div class="flex flex-wrap items-center gap-4">
        <UiArcadeButton
          type="submit"
          class="disabled:cursor-wait disabled:opacity-60"
          :disabled="status === 'saving'"
        >
          {{ myReview ? 'Actualizar' : 'Guardar valoración' }}
        </UiArcadeButton>
        <button
          v-if="myReview"
          type="button"
          class="font-display text-[11px] font-bold uppercase tracking-widest text-ink-muted transition hover:text-accent disabled:opacity-60"
          :disabled="status === 'saving'"
          @click="remove"
        >
          Borrar mi valoración
        </button>
        <p
          class="text-sm text-neon"
          role="status"
        >
          <template v-if="status === 'saved'">
            ¡Valoración guardada!
          </template>
          <template v-else-if="status === 'deleted'">
            Valoración borrada.
          </template>
        </p>
      </div>
    </form>
  </UiGlassPanel>
</template>
