<template>
  <div class="flex gap-3 flex-wrap">
    <!-- Pay Button -->
    <button
      v-if="canPay"
      @click="handlePay"
      :disabled="loading"
      class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
    >
      <svg v-if="loading" class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <svg v-else class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
      </svg>
      Pay Now
    </button>

    <!-- Update Button -->
    <button
      v-if="canUpdate"
      @click="handleUpdate"
      :disabled="loading"
      class="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
    >
      <svg v-if="loading" class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
      </svg>
      Update
    </button>

    <!-- Refund Button -->
    <button
      v-if="canRefund"
      @click="handleRefund"
      :disabled="loading"
      class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
    >
      <svg v-if="loading" class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
      </svg>
      Refund
    </button>

    <!-- Cancel Button -->
    <button
      v-if="canCancel"
      @click="handleCancel"
      :disabled="loading"
      class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
    >
      <svg v-if="loading" class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
      </svg>
      Cancel
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAccommodationBookingStore } from '@/components/stores/accommodationbooking/accommodationbooking.store'
import { toast } from 'vue-sonner'

// Props
interface Props {
  bookingId: string
  bookingStatus: number
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

// Composables
const router = useRouter()
const bookingStore = useAccommodationBookingStore()

// State
const actionLoading = ref(false)

// Computed - Button visibility logic
const canUpdate = computed(() => {
  return props.bookingStatus === 0 || props.bookingStatus === 1
})

const canPay = computed(() => {
  return props.bookingStatus === 0
})

const canCancel = computed(() => {
  return props.bookingStatus === 0 || props.bookingStatus === 1 || props.bookingStatus === 3
})

const canRefund = computed(() => {
  return props.bookingStatus === 3
})

const loading = computed(() => props.loading || actionLoading.value)

// Methods
const handleUpdate = () => {
  console.log('🔄 Navigating to update booking:', props.bookingId)
  router.push(`/bookings/update/${props.bookingId}`)
}

const handlePay = async () => {
  try {
    actionLoading.value = true
    console.log('💳 Processing payment for booking:', props.bookingId)
    
    await bookingStore.payBooking(props.bookingId)
    
    // Success toast is handled by store
    console.log('✅ Payment processed successfully')
    
  } catch (error) {
    console.error('❌ Payment failed:', error)
    // Error toast is handled by store
  } finally {
    actionLoading.value = false
  }
}

const handleCancel = async () => {
  try {
    // Confirm cancellation
    const confirmed = window.confirm('Are you sure you want to cancel this booking? This action cannot be undone.')
    
    if (!confirmed) {
      return
    }

    actionLoading.value = true
    console.log('❌ Cancelling booking:', props.bookingId)
    
    await bookingStore.cancelBooking(props.bookingId)
    
    // Success toast is handled by store
    console.log('✅ Booking cancelled successfully')
    
  } catch (error) {
    console.error('❌ Cancellation failed:', error)
    // Error toast is handled by store
  } finally {
    actionLoading.value = false
  }
}

const handleRefund = async () => {
  try {
    // Confirm refund request
    const confirmed = window.confirm('Are you sure you want to request a refund for this booking?')
    
    if (!confirmed) {
      return
    }

    actionLoading.value = true
    console.log('💰 Requesting refund for booking:', props.bookingId)
    
    await bookingStore.refundBooking(props.bookingId)
    
    // Success toast is handled by store
    console.log('✅ Refund requested successfully')
    
  } catch (error) {
    console.error('❌ Refund request failed:', error)
    // Error toast is handled by store
  } finally {
    actionLoading.value = false
  }
}
</script>