<script lang="ts" setup>
import type { AuthFormField, FormSubmitEvent } from '@nuxt/ui';
import * as z from 'zod';

definePageMeta({
  layout: false
})

const config = useRuntimeConfig()
const apiBase = config.public.apiBase

const fields: AuthFormField[] = [
  {
    name: 'username',
    type: 'text',
    label: 'Username',
    placeholder: 'Enter username',
    defaultValue: 'chossy',
  }, 
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    placeholder: 'Enter your password',
    defaultValue: 'chossy',
  }
]

const schema = z.object({
  username: z.string('Username is required'),
  password: z.string('Password is required')
})

type Schema = z.output<typeof schema>

type LoginResponse = {
  data: {
    token: string
  }
}

const body = ref<Schema>()
const errorMessage = ref('')
const loading = computed(() => ['pending', 'success'].includes(status.value))

const { data, status, execute, error } = useFetch<LoginResponse>(`${apiBase}/api/users/login`, {
  method: 'POST',
  body,
  immediate: false,
  watch: false
})

async function onSubmit(payload: FormSubmitEvent<Schema>)
{
  body.value = payload.data
  await execute()

  if (status.value === 'error')
  {
    errorMessage.value = error.value?.data ? error.value?.data.errors : 'Something went wrong'
    return
  }

  const userToken = useCookie('user_token', {
    maxAge: 60*60*24*14,
    sameSite: 'lax'
  })

  userToken.value = data.value?.data.token
  await navigateTo('/customers')
}
</script>

<template>
  <div class="h-screen flex items-center justify-center px-4">
    <UPageCard class="w-full max-w-sm" variant="subtle">
      <UAuthForm
        :schema="schema"
        :fields="fields"
        title="Login"
        icon="i-lucide-lock"
        :submit="{ label: 'Login', loading }"
        @submit="onSubmit"
      >
        <template #description>
          Don't have an account ? <ULink to="/register" class="text-primary font-medium">Register</ULink>
        </template>

        <template #validation>
          <UAlert 
            v-if="errorMessage"
            color="error"
            variant="outline"
            title="Failed"
            :description="errorMessage"
          />
        </template>
      </UAuthForm>
    </UPageCard>
  </div>
</template>