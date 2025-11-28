<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 transform hover:scale-105">
    <!-- ✅ Card Header - Discount Badge -->
    <div class="relative bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
      <!-- Discount Badge -->
      <div class="absolute top-3 right-3 bg-yellow-400 text-yellow-900 rounded-full w-16 h-16 flex items-center justify-center font-bold text-lg shadow-md">
        {{ coupon.percentOff }}<span class="text-sm">%</span>
      </div>

      <!-- Coupon Name -->
      <h3 class="text-xl font-bold pr-20">{{ coupon.couponName }}</h3>
      
      <!-- Coupon ID (small) -->
      <p class="text-blue-100 text-xs font-mono mt-2">ID: {{ coupon.couponId.substring(0, 12) }}...</p>
    </div>

    <!-- ✅ Card Body -->
    <div class="p-6 space-y-4">
      <!-- Description -->
      <div>
        <p class="text-gray-600 text-sm line-clamp-2">{{ coupon.description }}</p>
      </div>

      <!-- ✅ Stats Section -->
      <div class="grid grid-cols-2 gap-4 py-4 border-t border-b border-gray-200">
        <!-- Points Required -->
        <div class="bg-blue-50 rounded-lg p-3">
          <p class="text-xs text-gray-600 mb-1">
            <i class="fas fa-star text-blue-600 mr-1"></i>Points Required
          </p>
          <p class="text-lg font-bold text-blue-600">{{ coupon.points }}</p>
        </div>

        <!-- Discount Amount -->
        <div class="bg-green-50 rounded-lg p-3">
          <p class="text-xs text-gray-600 mb-1">
            <i class="fas fa-percent text-green-600 mr-1"></i>Discount
          </p>
          <p class="text-lg font-bold text-green-600">{{ coupon.percentOff }}% OFF</p>
        </div>
      </div>

      <!-- ✅ Status / Points Check -->
      <div v-if="isCustomer" class="text-sm">
        <div v-if="isPurchased" class="flex items-center text-green-600 font-semibold">
          <i class="fas fa-check-circle mr-2"></i>
          You own this coupon
        </div>
        <div v-else-if="customerPoints >= coupon.points" class="flex items-center text-green-600">
          <i class="fas fa-check-circle mr-2"></i>
          <span>{{ customerPoints - coupon.points }} points will remain</span>
        </div>
        <div v-else class="flex items-center text-red-600">
          <i class="fas fa-exclamation-circle mr-2"></i>
          <span>Need {{ coupon.points - customerPoints }} more points</span>
        </div>
      </div>
    </div>

    <!-- ✅ Card Footer - Actions -->
    <div class="bg-gray-50 px-6 py-4 flex gap-3">
      <!-- ✅ For CUSTOMER -->
      <template v-if="isCustomer">
        <button
          v-if="isPurchased"
          disabled
          class="flex-1 px-4 py-2 bg-green-100 text-green-700 rounded-lg font-semibold cursor-not-allowed flex items-center justify-center gap-2"
        >
          <i class="fas fa-check-circle"></i>
          Owned
        </button>

        <!-- ✅ UPDATED: Open modal instead of direct purchase -->
        <button
          v-else
          @click="handlePurchase"
          :disabled="!canPurchase || isPurchasing"
          :class="[
            'flex-1 px-4 py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors',
            canPurchase
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          ]"
        >
          <i v-if="!isPurchasing" class="fas fa-shopping-cart"></i>
          <i v-else class="fas fa-spinner animate-spin"></i>
          {{ isPurchasing ? 'Loading...' : 'Purchase' }}
        </button>
      </template>

      <!-- ✅ For SUPERADMIN -->
      <template v-else-if="isSuperadmin">
        <RouterLink :to="`/coupon/edit/${coupon.couponId}`" class="flex-1">
          <button class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold flex items-center justify-center gap-2">
            <i class="fas fa-edit"></i>
            Edit
          </button>
        </RouterLink>

        <button
          @click="handleDelete"
          :disabled="isDeleting"
          class="px-4 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg transition-colors font-semibold flex items-center justify-center gap-2"
        >
          <i v-if="!isDeleting" class="fas fa-trash"></i>
          <i v-else class="fas fa-spinner animate-spin"></i>
        </button>
      </template>

      <!-- ✅ View Details Link -->
      <RouterLink :to="`/coupon/:couponId`" class="flex-1">
        <button class="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-semibold flex items-center justify-center gap-2">
          <i class="fas fa-eye"></i>
          Details
        </button>
      </RouterLink>
    </div>

    <!-- ✅ ADDED: Purchase Modal -->
    <PurchaseCouponWindow
      :is-open="showPurchaseModal"
      :coupon="coupon"
      :current-points="customerPoints"
      :customer-id="customerId"
      @close="handlePurchaseModalClose"
      @purchase-success="handlePurchaseSuccess"
      @purchase-error="handlePurchaseError"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useLoyaltyStore } from '@/components/stores/loyalty/loyalty.store'
import PurchaseCouponWindow from '@/components/coupon/PurchaseCouponWindow.vue'
import type { CouponResponse } from '@/components/interfaces/loyalty.interface'

// Props
interface Props {
  coupon: CouponResponse
  isSuperadmin: boolean
  isCustomer: boolean
  customerId: string
  customerPoints: number
  purchasedCouponIds: Set<string>
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  purchaseSuccess: [couponId: string, couponName: string]
  purchaseError: [error: string]
  edit: [couponId: string]
  delete: [couponId: string]
}>()

// Store
const loyaltyStore = useLoyaltyStore()

// State
const isPurchasing = ref(false)
const isDeleting = ref(false)
const showPurchaseModal = ref(false)

// ✅ Computed properties
const isPurchased = computed(() => {
  return props.purchasedCouponIds.has(props.coupon.couponId)
})

const canPurchase = computed(() => {
  return !isPurchased.value && props.customerPoints >= props.coupon.points
})

// Methods
const handlePurchase = () => {
  console.log('🛒 Opening purchase modal for coupon:', props.coupon.couponId)
  showPurchaseModal.value = true
}

const handlePurchaseSuccess = (couponName: string) => {
  console.log('✅ Purchase success emitted from modal')
  emit('purchaseSuccess', props.coupon.couponId, couponName)
  showPurchaseModal.value = false
}

const handlePurchaseError = (error: string) => {
  console.error('❌ Purchase error:', error)
  emit('purchaseError', error)
}

const handlePurchaseModalClose = () => {
  console.log('Modal closed')
  showPurchaseModal.value = false
}

const handleDelete = async () => {
  if (!confirm('Are you sure you want to delete this coupon?')) {
    return
  }

  isDeleting.value = true

  try {
    console.log('🗑️ Deleting coupon:', props.coupon.couponId)
    emit('delete', props.coupon.couponId)
  } catch (err) {
    console.error('❌ Error deleting coupon:', err)
  } finally {
    isDeleting.value = false
  }
}
</script>

<style scoped>
/* Line clamp for description */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Smooth hover animation */
@media (prefers-reduced-motion: no-preference) {
  .transform {
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }
}

/* Badge shadow */
@media (max-width: 768px) {
  .grid-cols-2 {
    grid-template-columns: 1fr 1fr;
  }
}
</style>