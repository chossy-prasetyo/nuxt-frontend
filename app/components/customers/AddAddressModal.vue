<script lang="ts" setup>
import type { FormSubmitEvent } from '@nuxt/ui';
import * as z from 'zod';
import type { Contact } from '~/types';

const config = useRuntimeConfig()
const apiBase = config.public.apiBase

const props = defineProps<{ contact: Contact | null }>()
const userToken = useCookie('user_token')
const open = ref(false)
const body = ref<Record<string, unknown>>()
const toast = useToast()

const schema = z.object({
  street: z.preprocess(
    emptyToUndefined,
    z.string().max(255, 'Too long').optional()
  ),
  city: z.preprocess(
    emptyToUndefined,
    z.string('City is required').max(100, 'Too long')
  ),
  province: z.preprocess(
    emptyToUndefined,
    z.string('Province is required').max(100, 'Too long')
  ),
  country: z.preprocess(
    emptyToUndefined,
    z.string('Country is required').max(255, 'Too long')
  ),
  postal_code: z.preprocess(
    emptyToUndefined,
    z.string().max(10, 'Too long').optional()
  ),
})

type Schema = z.output<typeof schema>

const state = reactive<Partial<Schema>>({
  street: undefined,
  city: undefined,
  province: undefined,
  country: undefined,
  postal_code: undefined,
})

const { status, execute, error } = useFetch(
  () => `${apiBase}/api/contacts/${props.contact?.id}/addresses`,
  {
    method: 'POST',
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
    street: event.data.street ?? null,
    city: event.data.city ?? null,
    province: event.data.province ?? null,
    country: event.data.country,
    postal_code: event.data.postal_code ?? null,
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

  toast.add({ title: 'Success', description: 'New address added' })
  open.value = false
  state.street = undefined
  state.city = undefined
  state.province = undefined
  state.country = undefined
  state.postal_code = undefined
  await refreshNuxtData('getAddresses')
}
</script>

<template>
  <UModal 
    v-model:open="open"
    title="New Address"
    description="Add a new address to a contact"
  >
    <UButton label="Add Address" icon="i-lucide-plus" />

    <template #body>
      <UForm
        :schema="schema"
        :state="state"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField label="Street" name="street">
          <UInput v-model="state.street" class="w-full" />
        </UFormField>
        <UFormField label="City" name="city" required>
          <UInput v-model="state.city" class="w-full" />
        </UFormField>
        <UFormField label="Province" name="province" required>
          <UInput v-model="state.province" class="w-full" />
        </UFormField>
        <UFormField label="Country" name="country" required>
          <UInput v-model="state.country" class="w-full" />
        </UFormField>
        <UFormField label="Postal Code" name="postal_code">
          <UInput v-model="state.postal_code" class="w-full" />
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
            type="submit"
            :loading="status === 'pending'"
          />
        </div>
      </UForm>
    </template>
  </UModal>
</template>