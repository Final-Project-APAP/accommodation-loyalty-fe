<template>
  <div class="flex gap-3 flex-wrap">
    <!-- Pay Button -->
    <button
      v-if="canPay"
      @click="showPayModal = true"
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
    <!-- <button
      v-if="canRefund"
      @click="showRefundModal = true"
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
    </button> -->

    <!-- Cancel Button -->
    <button
      v-if="canCancel"
      @click="showCancelModal = true"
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

    <!-- ✅ Pay Confirmation Modal - Same Style as DeletePropertyButton -->
    <Teleport to="body">
      <div
        v-if="showPayModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background-color: rgba(0, 0, 0, 0.3);"
        @click.self="showPayModal = false"
      >
        <div 
          class="bg-white rounded-lg shadow-xl w-full max-w-md transform transition-all duration-200 ease-out"
          :class="{ 'scale-100 opacity-100': showPayModal, 'scale-95 opacity-0': !showPayModal }"
          @click.stop
        >
          <!-- Modal Header -->
          <div class="bg-green-600 text-white px-6 py-4 rounded-t-lg">
            <div class="flex justify-between items-center">
              <h3 class="text-lg font-semibold">Confirm Payment?</h3>
              <button
                @click="showPayModal = false"
                class="text-white hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-green-700"
                :disabled="actionLoading"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
          </div>

          <!-- Modal Body -->
          <div class="p-6">
            <!-- Icon & Message -->
            <div class="flex items-center mb-6">
              <div class="flex-shrink-0 w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path>
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-gray-700">Are you sure you want to confirm payment for this booking?</p>
              </div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="bg-gray-50 px-6 py-4 rounded-b-lg flex justify-end space-x-3 border-t">
            <button
              @click="showPayModal = false"
              :disabled="actionLoading"
              class="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              No
            </button>
            <button
              @click="confirmPayment"
              :disabled="actionLoading"
              class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
            >
              <span v-if="actionLoading" class="flex items-center">
                <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
              <span v-else>Yes</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ✅ Cancel Confirmation Modal - Same Style as DeletePropertyButton -->
    <Teleport to="body">
      <div
        v-if="showCancelModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background-color: rgba(0, 0, 0, 0.3);"
        @click.self="showCancelModal = false"
      >
        <div 
          class="bg-white rounded-lg shadow-xl w-full max-w-md transform transition-all duration-200 ease-out"
          :class="{ 'scale-100 opacity-100': showCancelModal, 'scale-95 opacity-0': !showCancelModal }"
          @click.stop
        >
          <!-- Modal Header -->
          <div class="bg-red-600 text-white px-6 py-4 rounded-t-lg">
            <div class="flex justify-between items-center">
              <h3 class="text-lg font-semibold">Cancel Booking?</h3>
              <button
                @click="showCancelModal = false"
                class="text-white hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-red-700"
                :disabled="actionLoading"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>
          </div>

          <!-- Modal Body -->
          <div class="p-6">
            <!-- Warning Icon & Message -->
            <div class="flex items-center mb-6">
              <div class="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.268 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-gray-700">This action cannot be undone.</p>
              </div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="bg-gray-50 px-6 py-4 rounded-b-lg flex justify-end space-x-3 border-t">
            <button
              @click="showCancelModal = false"
              :disabled="actionLoading"
              class="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              No
            </button>
            <button
              @click="confirmCancel"
              :disabled="actionLoading"
              class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              <span v-if="actionLoading" class="flex items-center">
                <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 718-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Cancelling...
              </span>
              <span v-else>Yes</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAccommodationBookingStore } from '@/stores/accommodationbooking/accommodationbooking.store'
import { toast } from 'vue-sonner'

// Props
interface Props {
  bookingId: string
  bookingStatus: number
  refund? : number
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false
})

// Emits - PASTIKAN ADA
const emit = defineEmits<{
  'payment-success': [billId: string]  // ✅ Emit dengan billId
  'cancel-success': []
  'refund-success': []
  'action-completed': []
}>()

// Composables
const router = useRouter()
const bookingStore = useAccommodationBookingStore()

const BILL_API = import.meta.env.VITE_BILL_URL || 'http://localhost:5175'
const SELF_FE_URL = import.meta.env.VITE_SELF_URL 

// State
const actionLoading = ref(false)
const showPayModal = ref(false)
const showCancelModal = ref(false)
const showRefundModal = ref(false)

// Computed - Button visibility logic
const canUpdate = computed(() => {
  return props.bookingStatus === 0
})

const canPay = computed(() => {
  return props.bookingStatus === 0
})

const canCancel = computed(() => {
  return props.bookingStatus === 0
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

const refundAmount = computed(() => {
  if (props.refund && props.refund > 0) {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(props.refund)
  }
  return 'Rp 0'
})

// ✅ Updated Confirm Payment Handler - LANGSUNG REDIRECT KE BILL FE
const confirmPayment = async () => {
  try {
    actionLoading.value = true
    console.log('💳 Redirecting to Bill FE for payment - booking:', props.bookingId)
    
    // ✅ Get Bill ID by service reference (bookingId)
    const billId = await getBillIdByServiceReference(props.bookingId)
    console.log('✅ Bill ID retrieved:', billId)
    
    // ✅ Get auth data dari localStorage
    const { token, user } = getAuthData()
    
    // ✅ Build redirect URL sesuai format yang diminta
    // Redirect to specific bill detail
    const url = `${BILL_API}/auth-callback?token=${encodeURIComponent(token)}&user=${encodeURIComponent(JSON.stringify(user))}&redirect=${encodeURIComponent(`/bills/${billId}`)}`
    
    console.log('🔄 Redirecting to Bill FE:', url)
    
    // ✅ Emit event dengan billId
    emit('payment-success', billId)
    
    // ✅ Redirect ke auth-callback
    window.location.href = url
    
    showPayModal.value = false
    
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to process payment'
    console.error('❌ Payment error:', error)
    toast.error('Payment Failed', { description: message })
    showPayModal.value = false
  } finally {
    actionLoading.value = false
  }
}

// Saat payment berhasil
const handlePaymentSuccess = (billIdResponse: string) => {
  console.log('✅ Payment successful, bill ID:', billIdResponse)
  
  // ✅ Emit dengan billId
  emit('payment-success', billIdResponse)
}

const handlePayment = async () => {
  try {
    console.log('💳 Redirecting to Bill FE for payment - booking:', props.bookingId)
    
    // ✅ Get Bill ID by service reference (bookingId)
    const billId = await getBillIdByServiceReference(props.bookingId)
    console.log('✅ Bill ID retrieved:', billId)
    
    // ✅ Generate auth callback URL dengan token & user
    const authCallbackUrl = generateAuthCallbackUrl(billId, '/bills')
    
    console.log('🔄 Redirecting to Bill FE:', authCallbackUrl)
    
    // ✅ Emit event dengan billId
    emit('payment-success', billId)
    
    // ✅ Redirect ke auth-callback (akan parse token & forward ke Bill FE)
    window.location.href = authCallbackUrl
    
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to redirect to payment'
    console.error('❌ Payment redirect error:', error)
    toast.error('Failed to Redirect to Payment', { description: message })
  } finally {
  }
}

const getBillIdByServiceReference = async (bookingId: string): Promise<string> => {
  try {
    console.log('🔍 Fetching Bill ID by service reference:', bookingId)
    
    const billApiUrl = import.meta.env.VITE_API_BILL_URL || 'http://localhost:8082/api'
    const apiUrl = `${billApiUrl}/bill/reference/${bookingId}`
    
    console.log('📡 API URL:', apiUrl)

    const apiKey = import.meta.env.VITE_API_KEY_BE_BILL || ''
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'API-Key': apiKey
    }

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers
    })

    console.log('📥 Response status:', response.status)

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to fetch bill reference`)
    }

    const data = await response.json()
    console.log('📦 Bill reference response:', data)

    // ✅ Extract bill ID dari response
    const billId = data?.data?.id || data?.id

    if (!billId) {
      throw new Error('Bill ID not found in response')
    }

    console.log('✅ Found Bill ID:', billId)
    return billId

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch bill ID'
    console.error('❌ Error fetching bill ID:', err)
    throw new Error(`Cannot get Bill ID: ${message}`)
  }
}

const getAuthData = () => {
  const token = localStorage.getItem('token')
  const userJson = localStorage.getItem('user')
  
  if (!token || !userJson) {
    throw new Error('Auth data not found in localStorage')
  }
  
  try {
    const user = JSON.parse(userJson)
    return { token, user }
  } catch (err) {
    throw new Error('Invalid user data in localStorage')
  }
}

// ✅ Helper: Generate auth callback URL dengan token & user
const generateAuthCallbackUrl = (billId: string, redirectPath: string = '/bills'): string => {
  try {
    const { token, user } = getAuthData()
    
    // Build full redirect path dengan billId
    const fullRedirectPath = `${redirectPath}/${billId}`
    
    // Build URL ke accommodation FE auth-callback
    // Yang akan forward ke Bill FE setelah parse token
    const ACCOMMODATION_FE_URL = SELF_FE_URL // Current FE
    
    // ✅ URL format sesuai contoh
    const authCallbackUrl = `${ACCOMMODATION_FE_URL}/auth-callback?token=${encodeURIComponent(token)}&user=${encodeURIComponent(JSON.stringify(user))}&redirect=${encodeURIComponent(fullRedirectPath)}`
    
    console.log('🔗 Generated auth callback URL:', {
      billId,
      redirectPath: fullRedirectPath,
      hasToken: !!token,
      hasUser: !!user
    })
    
    return authCallbackUrl
    
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate callback URL'
    console.error('❌ Error generating callback URL:', err)
    throw new Error(message)
  }
}

// ✅ Updated Confirm Cancel Handler
const confirmCancel = async () => {
  try {
    actionLoading.value = true
    console.log('❌ Cancelling booking:', props.bookingId)
    
    await bookingStore.cancelBooking(props.bookingId)
    
    showCancelModal.value = false
    console.log('✅ Booking cancelled successfully')

    
  } catch (error) {
    console.error('❌ Cancellation failed:', error)
    showCancelModal.value = false
  } finally {
    actionLoading.value = false
  }
}

// ✅ Updated Confirm Refund Handler
// const confirmRefund = async () => {
//   try {
//     actionLoading.value = true
//     console.log('💰 Requesting refund for booking:', props.bookingId)
    
//     await bookingStore.refundBooking(props.bookingId)
    
//     showRefundModal.value = false
//     console.log('✅ Refund requested successfully')
    
//     // ✅ Emit events untuk notify parent
//     emit('refundSuccess')
//     emit('actionCompleted')
    
//   } catch (error) {
//     console.error('❌ Refund request failed:', error)
//     showRefundModal.value = false
//   } finally {
//     actionLoading.value = false
//   }
// }
</script>

<!-- Add the same style section as DeletePropertyButton -->
<style scoped>
/* ✅ Smooth modal animations - Same as DeletePropertyButton */
.modal-enter-active {
  transition: all 0.2s ease-out;
}

.modal-leave-active {
  transition: all 0.15s ease-in;
}

.modal-enter-from {
  opacity: 0;
  transform: scale(0.95);
}

.modal-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>