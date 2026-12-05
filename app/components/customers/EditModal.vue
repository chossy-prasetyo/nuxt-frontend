<script lang="ts" setup>
import type { Contact } from '~/types';
import * as z from 'zod';
import type { FormSubmitEvent } from '@nuxt/ui';

const config = useRuntimeConfig()
const apiBase = config.public.apiBase

const props = defineProps<{ contact: Contact | null }>()
const open = defineModel<boolean>('open', { default: false })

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

const state = reactive<Partial<Schema>>({})
const toast = useToast()
const userToken = useCookie('user_token')
const body = ref<Record<string, unknown>>()

watch(open, (isOpen) => {
  if (isOpen && props.contact) {
    state.first_name = props.contact.first_name
    state.last_name = props.contact.last_name ?? undefined
    state.email = props.contact.email ?? undefined
    state.phone = props.contact.phone ?? undefined
  }
})

const { status, execute, error } = useFetch(
  () => `${apiBase}/api/contacts/${props.contact?.id}`, 
  {
    method: 'PUT',
    headers: {
      'Authorization': String(userToken.value)
    },
    body,
    immediate: false,
    watch: false
  }
)

async function onSubmit(event: FormSubmitEvent<Schema>)
{
  body.value = {
    first_name: event.data.first_name,
    last_name: event.data.last_name ?? null,
    email: event.data.email ?? null,
    phone: event.data.phone ?? null
  }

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

  toast.add({ title: 'Success', description: 'Contact updated' })
  open.value = false
  await refreshNuxtData('getContacts')
}
</script>

<template>
  <UModal v-model:open="open" title="Edit Contact" description="Edit detail of contact">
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
            label="Save"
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