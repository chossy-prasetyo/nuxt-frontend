<script setup lang="ts">
import type { Contact } from '~/types';

const config = useRuntimeConfig()
const apiBase = config.public.apiBase

const props = defineProps<{ contact: Contact | null }>()
const open = defineModel<boolean>('open', { default: false })
const toast = useToast()
const userToken = useCookie('user_token')

const { status, execute, error } = useFetch(
  () => `${apiBase}/api/contacts/${props.contact?.id}`,
  {
    method: 'DELETE',
    headers: {
      'Authorization': String(userToken.value)
    },
    immediate: false,
    watch: false
  }
)

const emit = defineEmits<{ deleted: [] }>()

async function onSubmit()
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

  toast.add({ title: 'Success', description: 'Contact deleted' })
  open.value = false
  emit('deleted')
}
</script>

<template>
  <UModal
    v-model:open="open"
    title="Delete Contact"
    :description="`Delete &quot;${[props.contact?.first_name, props.contact?.last_name].filter(Boolean).join(' ')}&quot; and all addresses in it ?`"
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
          @click="onSubmit"
        />
      </div>
    </template>
  </UModal>
</template>
