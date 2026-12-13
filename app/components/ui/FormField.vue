<script setup lang="ts">
/** Labelled input (or textarea) with hint and error, styled like the search filters. */
const props = withDefaults(defineProps<{
  id: string
  label: string
  type?: 'text' | 'email' | 'password'
  autocomplete?: string
  required?: boolean
  maxlength?: number
  /** Renders a textarea with this many rows instead of an input. */
  rows?: number
  hint?: string
  error?: string
}>(), {
  type: 'text',
  autocomplete: undefined,
  required: false,
  maxlength: undefined,
  rows: undefined,
  hint: undefined,
  error: undefined,
})

const model = defineModel<string>({ required: true })

const describedBy = computed(() => [props.error && `${props.id}-error`, props.hint && `${props.id}-hint`].filter(Boolean).join(' ') || undefined)
</script>

<template>
  <div>
    <label
      :for="id"
      class="mb-2 block font-display text-[10px] font-bold uppercase tracking-[0.18em] text-ink-muted"
    >{{ label }}</label>
    <component
      :is="rows ? 'textarea' : 'input'"
      :id="id"
      v-model="model"
      :type="rows ? undefined : type"
      :rows="rows"
      :autocomplete="autocomplete"
      :required="required"
      :maxlength="maxlength"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
      class="w-full rounded-lg border bg-black/30 px-3 py-2.5 text-sm text-ink transition placeholder:text-ink-faint focus:outline-none"
      :class="[error ? 'border-accent focus:border-accent' : 'border-line focus:border-neon/60', rows && 'resize-y leading-relaxed']"
    />
    <p
      v-if="error"
      :id="`${id}-error`"
      class="mt-1.5 text-xs text-accent"
      style="filter: brightness(1.35)"
    >
      {{ error }}
    </p>
    <p
      v-else-if="hint"
      :id="`${id}-hint`"
      class="mt-1.5 text-xs text-ink-faint"
    >
      {{ hint }}
    </p>
  </div>
</template>
