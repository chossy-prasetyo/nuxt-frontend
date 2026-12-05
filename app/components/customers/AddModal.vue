<script setup lang="ts">
import * as z from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

const config = useRuntimeConfig()
const apiBase = config.public.apiBase

const schema = z.object({
  first_name: z.preprocess(
    emptyToUndefined,
    z.string('First name is required').min(3, 'Too short').max(100, 'Too long')
  ),
  last_name: z.preprocess(
    emptyToUndefined,
    z.string().max(100, 'Too long').optional()
  ),
  email: z.preprocess(
    emptyToUndefined,
    z.email('Invalid email').optional()
  ),
  phone: z.preprocess(
    emptyToUndefined,
    z.string().optional()
  )
})

type Schema = z.output<typeof schema>

const state = reactive<Partial<Schema>>({
  first_name: undefined,
  last_name: undefined,
  email: undefined,
  phone: undefined,
})

const open = ref(false)
const toast = useToast()
const body = ref<Schema>()
const userToken = useCookie('user_token')

const { status, execute, error } = useFetch(`${apiBase}/api/contacts`, {
  method: 'POST',
  headers: {
    'Authorization': String(userToken.value)
  },
  body,
  immediate: false,
  watch: false
})

async function onSubmit(event: FormSubmitEvent<Schema>)
{
  body.value = event.data
  await execute()

  if (status.value === 'error')
  {
    toast.add({
      title: 'Failed',
      description: error.value?.data ? error.value?.data.errors : 'Something went wrong',
      color: 'error'
    })
    return
  }

  toast.add({ title: 'Success', description: 'New contact added' })
  open.value = false
  state.first_name = undefined
  state.last_name = undefined
  state.email = undefined
  state.phone = undefined
  await refreshNuxtData('getContacts')
}
</script>

<template>
  <UModal v-model:open="open" title="New Contact" description="Add a new contact to your account">
    <UButton label="Add Contact" icon="i-lucide-plus" />

    <template #body>
      <UForm
        :schema="schema"
        :state="state"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField label="First Name" name="first_name" required>
          <UInput v-model="state.first_name" class="w-full" />
        </UFormField>
        <UFormField label="Last Name" name="last_name">
          <UInput v-model="state.last_name" class="w-full" />
        </UFormField>
        <UFormField label="Email" name="email">
          <UInput v-model="state.email" class="w-full" />
        </UFormField>
        <UFormField label="Phone" name="phone">
          <UInput v-model="state.phone" class="w-full" />
        </UFormField>
        <div class="flex justify-end gap-2">
          <UButton
            label="Cancel"
            color="neutral"
            variant="subtle"
            @click="open = false"
          />
          <UButton
            label="Submit"
            color="primary"
            variant="solid"
            type="submit"
            :loading="status === 'pending'"
          />
        </div>
      </UForm>
    </template>
  </UModal>
</template>
