<script setup lang="ts">
definePageMeta({ middleware: 'guest' })
useSeoMeta({ title: 'Iniciar sesión' })

const auth = useAuthStore()
const route = useRoute()
const redirectTo = computed(() => safeRedirect(route.query.redirect))

const form = reactive({ email: '', password: '', remember: true })
const errors = ref<FormErrors>({ message: null, fields: {} })
const isSubmitting = ref(false)

async function submit(): Promise<void> {
  isSubmitting.value = true
  errors.value = { message: null, fields: {} }
  try {
    await auth.login(form)
    await navigateTo(redirectTo.value)
  }
  catch (error) {
    errors.value = formErrors(error)
  }
  finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <AuthScreen
    eyebrow="Player 1"
    title="Insert coin"
    :error="errors.message"
    @submit="submit"
  >
    <UiFormField
      id="login-email"
      v-model="form.email"
      label="Correo electrónico"
      type="email"
      autocomplete="email"
      required
      :error="errors.fields.email"
    />
    <UiFormField
      id="login-password"
      v-model="form.password"
      label="Contraseña"
      type="password"
      autocomplete="current-password"
      required
      :error="errors.fields.password"
    />
    <label class="flex cursor-pointer items-center gap-3 text-sm text-ink-muted">
      <input
        v-model="form.remember"
        type="checkbox"
        class="size-4 accent-[var(--accent)]"
      >
      Mantener la sesión iniciada
    </label>
    <UiArcadeButton
      type="submit"
      class="w-full disabled:cursor-wait disabled:opacity-60 [&>span]:w-full [&>span]:justify-center"
      :disabled="isSubmitting"
    >
      {{ isSubmitting ? 'Cargando…' : 'Entrar' }}
    </UiArcadeButton>

    <template #footer>
      ¿Primera partida?
      <NuxtLink
        :to="{ path: '/registro', query: route.query }"
        class="font-semibold text-neon hover:underline"
      >Crea tu cuenta</NuxtLink>
    </template>
  </AuthScreen>
</template>
