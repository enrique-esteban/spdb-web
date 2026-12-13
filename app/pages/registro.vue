<script setup lang="ts">
definePageMeta({ middleware: 'guest' })
useSeoMeta({ title: 'Crear cuenta' })

const auth = useAuthStore()
const route = useRoute()

const form = reactive({ name: '', email: '', password: '', password_confirmation: '' })
const errors = ref<FormErrors>({ message: null, fields: {} })
const isSubmitting = ref(false)

async function submit(): Promise<void> {
  isSubmitting.value = true
  errors.value = { message: null, fields: {} }
  try {
    await auth.register(form)
    await navigateTo(safeRedirect(route.query.redirect))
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
    eyebrow="New player"
    title="Crea tu cuenta"
    :error="errors.message"
    @submit="submit"
  >
    <UiFormField
      id="register-name"
      v-model="form.name"
      label="Nombre de jugador"
      autocomplete="username"
      required
      :maxlength="40"
      hint="Es público: firma tus reseñas."
      :error="errors.fields.name"
    />
    <UiFormField
      id="register-email"
      v-model="form.email"
      label="Correo electrónico"
      type="email"
      autocomplete="email"
      required
      :error="errors.fields.email"
    />
    <UiFormField
      id="register-password"
      v-model="form.password"
      label="Contraseña"
      type="password"
      autocomplete="new-password"
      required
      hint="Mínimo 8 caracteres."
      :error="errors.fields.password"
    />
    <UiFormField
      id="register-password-confirmation"
      v-model="form.password_confirmation"
      label="Repite la contraseña"
      type="password"
      autocomplete="new-password"
      required
    />
    <UiArcadeButton
      type="submit"
      class="w-full disabled:cursor-wait disabled:opacity-60 [&>span]:w-full [&>span]:justify-center"
      :disabled="isSubmitting"
    >
      {{ isSubmitting ? 'Cargando…' : 'Empezar partida' }}
    </UiArcadeButton>

    <template #footer>
      ¿Ya tienes cuenta?
      <NuxtLink
        :to="{ path: '/entrar', query: route.query }"
        class="font-semibold text-neon hover:underline"
      >Inicia sesión</NuxtLink>
    </template>
  </AuthScreen>
</template>
