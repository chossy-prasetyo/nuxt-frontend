<script lang="ts" setup>
import type { DropdownMenuItem } from '@nuxt/ui';
import type { Address, Contact } from '~/types';

const config = useRuntimeConfig()
const apiBase = config.public.apiBase

const props = defineProps<{ contact: Contact | null }>()
const userToken = useCookie('user_token')
const open = defineModel<boolean>('open', { default: false })
const toast = useToast()

type ResponseAddress = { data: Address[] }

const { data: responseAddresses, status, execute, error } = useLazyFetch<ResponseAddress>(
  () => `${apiBase}/api/contacts/${props.contact?.id}/addresses`,
  {
    key: 'getAddresses',
    method: 'GET',
    headers: {
      'Authorization': String(userToken.value)
    },
    immediate: false,
    watch: false
  }
)

const addresses = computed(() => responseAddresses.value?.data ?? [])

watch(open, async (isOpen) => {
  if (isOpen && props.contact) {
    responseAddresses.value = undefined
    await execute()

    if (status.value === 'error')
    {
      toast.add({
        title: 'Failed to load address',
        description: error.value?.data ? error.value?.data.errors : 'Something went wrong',
        color: 'error',
        icon: 'i-lucide-circle-x',
        duration: 0
      })
    }
  }
})

const selectedAddress = ref<Address | null>(null)
const editOpen = ref(false)
const deleteOpen = ref(false)

function getDropdownActions(address: Address): DropdownMenuItem[] {
  return [
    {
      label: 'Edit',
      onSelect: () => {
        selectedAddress.value = address
        editOpen.value = true
      }
    },
    {
      label: 'Delete',
      color: 'error',
      onSelect: () => {
        selectedAddress.value = address
        deleteOpen.value = true
      }
    },
  ]
}
</script>

<template>
  <UModal 
    v-model:open="open" 
    title="Address" 
    :description="`List of addresses in &quot;${[props.contact?.first_name, props.contact?.last_name].filter(Boolean).join(' ')}&quot;`"
    :ui="{
      content: 'max-w-3xl'
    }"
  >
    <template #body>
      <CustomersAddAddressModal :contact="props.contact" />
      
      <UCard
        v-for="address in addresses"
        :key="address.id"
        :ui="{ body: 'p-4 sm:p-4' }"
        class="mt-4"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="flex min-w-0 gap-3">
            <div class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <UIcon name="i-lucide-map-pin" class="size-5" />
            </div>

            <div class="min-w-0 space-y-1">
              <p class="truncate font-medium">
                {{ address.city }}, {{ address.province }}
              </p>
              <p v-if="address.street" class="truncate text-sm text-muted">
                St. {{ address.street }}
              </p>
              <p class="flex items-center gap-1.5 text-sm text-muted">
                <UIcon name="i-lucide-globe" class="size-4 shrink-0" />
                <span class="truncate">
                  {{ [address.country, address.postal_code].filter(Boolean).join(' . ') }}
                </span>
              </p>
            </div>
          </div>

          <UDropdownMenu
            :items="getDropdownActions(address)"
            :content="{ side: 'left', align: 'start' }"
          >
            <UButton 
              icon="i-lucide-ellipsis-vertical"
              color="neutral"
              variant="ghost"
              size="sm"
              aria-label="Actions"
            />
          </UDropdownMenu>
        </div>
      </UCard>

      <CustomersEditAddressModal 
        v-model:open="editOpen"
        :contact-id="props.contact?.id"
        :address="selectedAddress"
      />
      <CustomersDeleteAddressModal 
        v-model:open="deleteOpen"
        :contact-id="props.contact?.id"
        :address="selectedAddress"
      />
    </template>
  </UModal>
</template>