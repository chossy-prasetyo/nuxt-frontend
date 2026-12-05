<script lang="ts" setup>
import type { Address } from '~/types';

const config = useRuntimeConfig()
const apiBase = config.public.apiBase

const props = defineProps<{ contactId: number | undefined, address: Address | null }>()
const open = defineModel<boolean>('open', { default: false })
const userToken = useCookie('user_token')
const toast = useToast()

const { status, execute, error } = useFetch(
  () => `${apiBase}/api/contacts/${props.contactId}/addresses/${props.address?.id}`,
  {
    method: 'DELETE',
    headers: {
      'Authorization': String(userToken.value)
    },
    immediate: false,
    watch: false
  }
)

async function onDelete()
{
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

  toast.add({ title: 'Success', description: 'Address deleted' })
  open.value = false
  await refreshNuxtData('getAddresses')
}
</script>

<template>
  <UModal
    v-model:open="open"
    title="Delete Address"
    :description="`Delete address &quot;${props.address?.city}&quot; ?`"
  >
    <template #body>
      <div class="flex justify-end gap-2">
        <UButton
          label="Cancel"
          color="neutral"
          variant="subtle"
          @click="open = false"
        />
        <UButton
          label="Delete"
          color="error"
          variant="solid"
          :loading="status === 'pending'"
          @click="onDelete"
        />
      </div>
    </template>
  </UModal>
</template>