<template>
  <span :class="getStatusClasses()">
    {{ getStatusText() }}
  </span>
</template>

<script setup lang="ts">
// Props
interface Props {
  status: number
}

const props = defineProps<Props>()

// Methods
const getStatusClasses = (): string => {
  const baseClasses = 'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium'
  
  switch (props.status) {
    case 0:
      return `${baseClasses} bg-yellow-100 text-yellow-800`
    case 1:
      return `${baseClasses} bg-green-100 text-green-800`
    case 2:
      return `${baseClasses} bg-red-100 text-red-800`
    case 3:
      return `${baseClasses} bg-blue-100 text-purple-800`
    case 4:
      return `${baseClasses} bg-purple-100 text-blue-800`
    default:
      return `${baseClasses} bg-gray-100 text-gray-800`
  }
}

const getStatusText = (): string => {
  switch (props.status) {
    case 0:
      return 'Waiting for Payment'
    case 1:
      return 'Payment Confirmed'
    case 2:
      return 'Cancelled'
    case 3:
      return 'Request Refund'
    case 4:
      return 'Done'
    default:
      return 'Unknown'
  }
}
</script>