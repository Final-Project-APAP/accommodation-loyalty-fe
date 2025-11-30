<template>
  <!-- ✅ Modal Backdrop -->
  <Teleport to="body">
    <transition name="modal-fade">
      <div 
        v-if="isOpen" 
        class="fixed inset-0 bg-black/50 z-40 flex items-center justify-center p-4 pt-20 pb-4"
        @click="handleBackdropClick"
      >
        <!-- ✅ Modal Container - Fixed Max Height with Flexbox -->
        <div 
          @click.stop
          class="bg-white rounded-lg shadow-2xl max-w-md w-full transform transition-all flex flex-col max-h-[calc(100vh-120px)]"
        >
          <!-- ✅ Modal Header - Fixed Height -->
          <div class="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex items-center justify-between rounded-t-lg flex-shrink-0">
            <h2 class="text-xl font-bold flex items-center gap-3">
              <i class="fas fa-shopping-cart"></i>
              Confirm Purchase
            </h2>
            <button
              @click="handleCancel"
              type="button"
              class="text-white hover:bg-blue-500 p-2 rounded-lg transition-colors"
              aria-label="Close modal"
            >
              <i class="fas fa-times text-lg"></i>
            </button>
          </div>

          <!-- ✅ Modal Body - Scrollable Content -->
          <div class="p-6 space-y-6 overflow-y-auto flex-1">
            <!-- ✅ Current Loyalty Points Section -->
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm text-gray-600 mb-1">
                    <i class="fas fa-coins text-blue-600 mr-2"></i>Your Loyalty Points
                  </p>
                  <p class="text-3xl font-bold text-blue-600">{{ currentPoints }}</p>
                </div>
                <div class="text-5xl text-blue-200 opacity-50">
                  <i class="fas fa-star"></i>
                </div>
              </div>
            </div>

            <!-- ✅ Coupon Details Section -->
            <div class="space-y-4">
              <h3 class="font-semibold text-gray-900 text-lg">Coupon Details</h3>

              <!-- Coupon Name -->
              <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span class="text-gray-600 flex items-center gap-2">
                  <i class="fas fa-tag text-blue-600"></i>Coupon Name
                </span>
                <span class="font-semibold text-gray-900">{{ coupon.couponName }}</span>
              </div>

              <!-- Coupon Description -->
              <div class="p-3 bg-gray-50 rounded-lg">
                <p class="text-gray-600 text-sm mb-2 flex items-center gap-2">
                  <i class="fas fa-align-left text-blue-600"></i>Description
                </p>
                <p class="text-gray-900 text-sm">{{ coupon.description }}</p>
              </div>

              <!-- Discount Percentage -->
              <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                <span class="text-gray-600 flex items-center gap-2">
                  <i class="fas fa-percent text-green-600"></i>Discount
                </span>
                <span class="font-bold text-lg text-green-600">{{ coupon.percentOff }}% OFF</span>
              </div>
            </div>

            <!-- ✅ Cost Section -->
            <div class="space-y-3 py-4 border-t border-b border-gray-200">
              <h3 class="font-semibold text-gray-900 text-lg">Transaction Details</h3>

              <!-- Points Required -->
              <div class="flex items-center justify-between">
                <span class="text-gray-600 flex items-center gap-2">
                  <i class="fas fa-star text-yellow-500"></i>Points Required
                </span>
                <span class="font-bold text-lg text-gray-900">{{ coupon.points }}</span>
              </div>

              <!-- Points After Purchase -->
              <div class="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                <span class="text-gray-600 flex items-center gap-2">
                  <i class="fas fa-calculator text-blue-600"></i>Points After Purchase
                </span>
                <span class="font-bold text-lg" :class="pointsAfterPurchase >= 0 ? 'text-green-600' : 'text-red-600'">
                  {{ pointsAfterPurchase }}
                </span>
              </div>
            </div>

            <!-- ✅ Error Message - Insufficient Points -->
            <div v-if="insufficientPoints" class="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <i class="fas fa-exclamation-circle text-red-600 text-lg mt-1 flex-shrink-0"></i>
              <div>
                <h4 class="font-semibold text-red-900">Insufficient Points</h4>
                <p class="text-red-700 text-sm mt-1">
                  You need <span class="font-bold">{{ coupon.points - currentPoints }}</span> more points to purchase this coupon.
                </p>
                <p class="text-red-600 text-xs mt-2">
                  <i class="fas fa-lightbulb mr-1"></i>Complete more bookings to earn loyalty points!
                </p>
              </div>
            </div>

            <!-- ✅ Processing Message -->
            <div v-if="isProcessing" class="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center gap-3">
              <div class="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 flex-shrink-0"></div>
              <p class="text-blue-700 font-medium">Processing your purchase...</p>
            </div>

            <!-- ✅ Success Message -->
            <div v-if="hasSuccessMessage" class="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3 animate-pulse">
              <i class="fas fa-check-circle text-green-600 text-lg mt-1 flex-shrink-0"></i>
              <div>
                <h4 class="font-semibold text-green-900">✅ Purchase Successful!</h4>
                <p class="text-green-700 text-sm mt-1">{{ successMessage }}</p>
              </div>
            </div>

            <!-- ✅ Confirmation Message -->
            <div v-if="!insufficientPoints && !isProcessing && !hasSuccessMessage" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
              <i class="fas fa-info-circle text-yellow-600 text-lg mt-1 flex-shrink-0"></i>
              <div>
                <h4 class="font-semibold text-yellow-900">Confirm Purchase?</h4>
                <p class="text-yellow-700 text-sm mt-1">
                  You are about to spend <span class="font-bold">{{ coupon.points }}</span> loyalty points to purchase this coupon.
                </p>
              </div>
            </div>
          </div>

          <!-- ✅ Modal Footer - Sticky at Bottom -->
          <div class="bg-gray-50 px-6 py-4 rounded-b-lg flex gap-3 border-t border-gray-200 flex-shrink-0">
            <!-- Cancel Button -->
            <button
              @click="handleCancel"
              :disabled="isProcessing"
              type="button"
              class="flex-1 px-4 py-2.5 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed disabled:text-gray-400 flex items-center justify-center gap-2"
            >
              <i class="fas fa-times"></i>
              Cancel
            </button>

            <!-- ✅ Confirm/Purchase Button -->
            <button
              @click="handleConfirmPurchase"
              :disabled="isConfirmDisabled"
              type="button"
              :class="[
                'flex-1 px-4 py-2.5 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2',
                isConfirmDisabled
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700 active:bg-green-800'
              ]"
            >
              <i v-if="!isProcessing" class="fas fa-check-circle"></i>
              <i v-else class="fas fa-spinner animate-spin"></i>
              {{ isProcessing ? 'Processing...' : 'Confirm Purchase' }}
            </button>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useLoyaltyStore } from '@/stores/loyalty/loyalty.store'
import type { CouponResponse } from '@/interfaces/loyalty.interface'

// Props
interface Props {
  isOpen: boolean
  coupon: CouponResponse
  currentPoints: number
  customerId: string
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  close: []
  purchaseSuccess: [couponName: string]
  purchaseError: [error: string]
}>()

// Store
const loyaltyStore = useLoyaltyStore()

// State
const isProcessing = ref(false)
const successMessage = ref<string | null>(null)

// ✅ Computed properties
const insufficientPoints = computed(() => {
  return props.currentPoints < props.coupon.points
})

const pointsAfterPurchase = computed(() => {
  return props.currentPoints - props.coupon.points
})

const hasSuccessMessage = computed(() => {
  return successMessage.value !== null
})

const isConfirmDisabled = computed(() => {
  return insufficientPoints.value || isProcessing.value || hasSuccessMessage.value
})

// ✅ Watch for modal open/close to reset state
watch(() => props.isOpen, (newVal) => {
  if (!newVal) {
    // Reset state when modal closes
    setTimeout(() => {
      isProcessing.value = false
      successMessage.value = null
    }, 300) // Wait for transition animation
  }
})

// Methods
const handleCancel = () => {
  console.log('❌ Purchase cancelled')
  
  // Reset state
  isProcessing.value = false
  successMessage.value = null
  
  // Close modal
  emit('close')
}

const handleBackdropClick = () => {
  // Only close if not processing
  if (!isProcessing.value) {
    handleCancel()
  }
}

const handleConfirmPurchase = async () => {
  if (insufficientPoints.value || isProcessing.value) return

  isProcessing.value = true

  try {
    console.log('🔄 Processing coupon purchase...')
    console.log('Coupon ID:', props.coupon.couponId)
    console.log('Customer ID:', props.customerId)
    console.log('Points to spend:', props.coupon.points)

    // Make purchase request
    const result = await loyaltyStore.purchaseCoupon({
      customerId: props.customerId,
      couponId: props.coupon.couponId
    })

    if (result) {
      console.log('✅ Coupon purchased successfully!')
      
      // Show success message
      successMessage.value = `Successfully purchased "${props.coupon.couponName}"! You have ${pointsAfterPurchase.value} points remaining.`
      
      // Emit success event
      emit('purchaseSuccess', props.coupon.couponName)

      // Close modal after 2 seconds
      setTimeout(() => {
        handleCancel()
      }, 2000)
    } else {
      // Handle error from store
      const errorMsg = loyaltyStore.error || 'Failed to purchase coupon'
      console.error('❌ Purchase failed:', errorMsg)
      
      emit('purchaseError', errorMsg)
      isProcessing.value = false
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'An unexpected error occurred'
    console.error('❌ Error during purchase:', err)
    
    emit('purchaseError', errorMsg)
    isProcessing.value = false
  }
}

// Expose methods if needed by parent
defineExpose({
  reset: () => {
    isProcessing.value = false
    successMessage.value = null
  }
})
</script>

<style scoped>
/* Modal fade transition */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

/* Modal content animation */
.modal-fade-enter-active > div {
  animation: slideUp 0.3s ease;
}

.modal-fade-leave-active > div {
  animation: slideDown 0.3s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes slideDown {
  from {
    transform: translateY(0);
    opacity: 1;
  }
  to {
    transform: translateY(20px);
    opacity: 0;
  }
}

/* Responsive design */
@media (max-width: 640px) {
  .max-w-md {
    max-width: calc(100% - 1rem);
  }
}

:global(body.modal-open) {
  overflow: hidden;
}

/* ✅ Custom scrollbar styling (optional) */
.overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 10px;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #888;
  border-radius: 10px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #555;
}
</style>