<template>
  <div class="flex flex-wrap gap-3">
    <!-- Status 0: Waiting for Payment - Pay, Update, Cancel -->
    <template v-if="status === 0">
      <button 
        @click="showPaymentModal = true"
        :disabled="loading"
        class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
      >
        Pay
      </button>
      <RouterLink :to="`/bookings/update/${bookingId}`">
        <button class="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors">
          Update
        </button>
      </RouterLink>
      <button 
        @click="showCancelModal = true"
        :disabled="loading"
        class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
      >
        Cancel
      </button>
    </template>

    <!-- Status 1: Payment Confirmed - Update, Cancel -->
    <template v-else-if="status === 1">
      <RouterLink :to="`/bookings/update/${bookingId}`">
        <button class="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors">
          Update
        </button>
      </RouterLink>
      <button 
        @click="showCancelModal = true"
        :disabled="loading"
        class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
      >
        Cancel
      </button>
    </template>

    <!-- Status 4: Request Refund - Refund, Cancel -->
    <template v-else-if="status === 4">
      <button 
        @click="showRefundModal = true"
        :disabled="loading"
        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
      >
        Refund
      </button>
      <button 
        @click="showCancelModal = true"
        :disabled="loading"
        class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
      >
        Cancel
      </button>
    </template>

    <!-- Status 2 (Cancelled) and 3 (Done): No action buttons -->

    <!-- ✅ Payment Confirmation Modal -->
    <Teleport to="body">
      <div 
        v-if="showPaymentModal" 
        class="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50"
        @click="showPaymentModal = false"
      >
        <div 
          class="bg-white rounded-xl shadow-2xl p-6 max-w-sm mx-4 transform transition-all duration-200 scale-100"
          @click.stop
        >
          <div class="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-green-100 rounded-full">
            <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2 text-center">Confirm Payment?</h3>
          <p class="text-gray-600 mb-6 text-center">
            Are you sure you want to confirm payment for this booking?
          </p>
          <div class="flex gap-3">
            <button 
              @click="handleConfirmPayment"
              :disabled="loading"
              class="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 font-medium"
            >
              <span v-if="loading" class="flex items-center justify-center">
                <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
              <span v-else>Yes</span>
            </button>
            <button 
              @click="showPaymentModal = false"
              class="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
            >
              No
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ✅ Cancel Confirmation Modal -->
    <Teleport to="body">
      <div 
        v-if="showCancelModal" 
        class="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50"
        @click="showCancelModal = false"
      >
        <div 
          class="bg-white rounded-xl shadow-2xl p-6 max-w-sm mx-4 transform transition-all duration-200 scale-100"
          @click.stop
        >
          <div class="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2 text-center">Cancel Booking?</h3>
          <p class="text-gray-600 mb-6 text-center">
            Are you sure you want to cancel this booking? This action cannot be undone.
          </p>
          <div class="flex gap-3">
            <button 
              @click="handleConfirmCancel"
              :disabled="loading"
              class="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 font-medium"
            >
              <span v-if="loading" class="flex items-center justify-center">
                <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Cancelling...
              </span>
              <span v-else>Yes, Cancel</span>
            </button>
            <button 
              @click="showCancelModal = false"
              class="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
            >
              No
            </button>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- ✅ Refund Confirmation Modal -->
    <Teleport to="body">
      <div 
        v-if="showRefundModal" 
        class="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50"
        @click="showRefundModal = false"
      >
        <div 
          class="bg-white rounded-xl shadow-2xl p-6 max-w-sm mx-4 transform transition-all duration-200 scale-100"
          @click.stop
        >
          <div class="flex items-center justify-center w-12 h-12 mx-auto mb-4 bg-blue-100 rounded-full">
            <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"></path>
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2 text-center">Process Refund?</h3>
          <p class="text-gray-600 mb-6 text-center">
            Are you sure you want to process the refund for this booking?
          </p>
          <div class="flex gap-3">
            <button 
              @click="handleConfirmRefund"
              :disabled="loading"
              class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 font-medium"
            >
              <span v-if="loading" class="flex items-center justify-center">
                <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
              <span v-else">Yes, Refund</span>
            </button>
            <button 
              @click="showRefundModal = false"
              class="flex-1 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
            >
              No
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'

// Props
interface Props {
  status: number
  bookingId: string
  loading?: boolean
}

defineProps<Props>()

// Emits
const emit = defineEmits<{
  pay: []
  cancel: []
  refund: []
}>()

// Local state for modals
const showPaymentModal = ref(false)
const showCancelModal = ref(false)
const showRefundModal = ref(false)

// Modal handlers
const handleConfirmPayment = () => {
  emit('pay')
  showPaymentModal.value = false
}

const handleConfirmCancel = () => {
  emit('cancel')
  showCancelModal.value = false
}

const handleConfirmRefund = () => {
  emit('refund')
  showRefundModal.value = false
}
</script>