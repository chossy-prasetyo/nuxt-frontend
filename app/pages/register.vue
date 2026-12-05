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
    name: 'name',
    type: 'text',
    label: 'Name',
    placeholder: 'Enter your name',
    defaultValue: 'Chossy'
  }, 
  {
    name: 'username',
    type: 'text',
    label: 'Username',
    placeholder: 'Create username',
    defaultValue: 'chossy'
  }, 
  {
    name: 'password',
    label: 'Password',
    type: 'password',
    placeholder: 'Create password',
    defaultValue: 'chossy'
  }
]

const schema = z.object({
  name: z.string('Name is required').min(3, 'Name is too short').max(100, 'Name is too long'),
  username: z.string('Username is required').min(5, 'Username is too short').max(100, 'Username is too long'),
  password: z.string('Password is required').min(5, 'Password is too short').max(100, 'Password is too long'),
})

type Schema = z.output<typeof schema>

type RegisterResponse = {
  data: {
    token: string
  }
}

const body = ref<Schema>()
const errorMessage = ref('')
const loading = computed(() => ['pending', 'success'].includes(status.value))

const { data, status, execute, error } = useFetch<RegisterResponse>(`${apiBase}/api/users`, {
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
        title="Registration"
        icon="i-lucide-user-round-plus"
        :submit="{ label: 'Submit', loading }"
        @submit="onSubmit"
      >
        <template #description>
          Already have an account ? <ULink to="/login" class="text-primary font-medium">Login</ULink>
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