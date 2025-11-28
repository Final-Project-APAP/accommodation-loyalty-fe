<!-- filepath: c:\Users\rsula\Documents\Kuliah\APAP\tugas-individu\accommodation-2306222771-fe\src\components\coupon\PurchasedCouponCard.vue -->

<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300 transform hover:scale-105">
    <!-- ✅ Card Header -->
    <div class="relative bg-gradient-to-r from-green-600 to-green-700 p-6 text-white">
      <!-- Status Badge -->
      <div v-if="coupon.usedDate" class="absolute top-3 right-3 bg-gray-600 text-white rounded-full px-4 py-2 text-sm font-bold shadow-md flex items-center gap-2">
        <i class="fas fa-check-double"></i>
        USED
      </div>
      <div v-else class="absolute top-3 right-3 bg-yellow-400 text-yellow-900 rounded-full px-4 py-2 text-sm font-bold shadow-md flex items-center gap-2">
        <i class="fas fa-star"></i>
        AVAILABLE
      </div>

      <!-- Coupon Code Display -->
      <div class="pr-32">
        <h3 class="text-lg font-bold mb-1">{{ coupon.coupon?.couponName || 'Coupon' }}</h3>
        <p class="text-green-100 text-sm font-mono">Code: {{ coupon.code || 'N/A' }}</p>
      </div>
    </div>

    <!-- ✅ Card Body -->
    <div class="p-6 space-y-4">
      <!-- Description -->
      <div>
        <p class="text-gray-600 text-sm line-clamp-2">{{ coupon.coupon?.description || 'No description' }}</p>
      </div>

      <!-- ✅ Discount & Dates Info -->
      <div class="grid grid-cols-2 gap-4 py-4 border-t border-b border-gray-200">
        <!-- Discount -->
        <div class="bg-green-50 rounded-lg p-3">
          <p class="text-xs text-gray-600 mb-1">
            <i class="fas fa-percent text-green-600 mr-1"></i>Discount
          </p>
          <p class="text-lg font-bold text-green-600">{{ coupon.coupon?.percentOff || 0 }}% OFF</p>
        </div>

        <!-- Purchased Date -->
        <div class="bg-blue-50 rounded-lg p-3">
          <p class="text-xs text-gray-600 mb-1">
            <i class="fas fa-calendar-alt text-blue-600 mr-1"></i>Purchased
          </p>
          <p class="text-sm font-semibold text-blue-600">{{ formatDate(coupon.purchasedDate) }}</p>
        </div>
      </div>

      <!-- ✅ Used Date Info (if used) -->
      <div v-if="coupon.usedDate" class="bg-gray-100 rounded-lg p-3 border border-gray-300">
        <p class="text-xs text-gray-600 mb-1">
          <i class="fas fa-check-circle text-gray-600 mr-1"></i>Used On
        </p>
        <p class="text-sm font-semibold text-gray-700">{{ formatDate(coupon.usedDate) }}</p>
      </div>

      <!-- ✅ Status Indicator -->
      <div class="flex items-center gap-2 text-sm">
        <i v-if="coupon.usedDate" class="fas fa-circle text-gray-400"></i>
        <i v-else class="fas fa-circle text-green-500 animate-pulse"></i>
        <span v-if="coupon.usedDate" class="text-gray-600">This coupon has been used</span>
        <span v-else class="text-green-600 font-semibold">Ready to use on your next booking</span>
      </div>
    </div>

    <!-- ✅ Card Footer - Actions -->
    <div class="bg-gray-50 px-6 py-4 flex gap-3">
      <!-- ✅ Copy Code Button -->
      <button
        @click="handleCopyCode"
        :disabled="isCopying"
        class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed font-semibold flex items-center justify-center gap-2"
      >
        <i v-if="!isCopying" class="fas fa-copy"></i>
        <i v-else class="fas fa-check"></i>
        {{ isCopying ? 'Copied!' : 'Copy Code' }}
      </button>

      <!-- ✅ View Details Link -->
      <RouterLink :to="`/coupon/${coupon.couponId}`" class="flex-1">
        <button class="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-semibold flex items-center justify-center gap-2">
          <i class="fas fa-eye"></i>
          Details
        </button>
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import type { PurchasedCoupon, CouponResponse } from '@/components/interfaces/loyalty.interface'

// ✅ Props - Proper typing
interface Props {
  coupon: PurchasedCoupon & { coupon?: CouponResponse }
}

const props = defineProps<Props>()

// ✅ Emits - Proper typing
const emit = defineEmits<{
  copyCode: [code: string, name: string]
}>()

// ✅ State
const isCopying = ref(false)

// ✅ Methods
const formatDate = (dateString: string | null | undefined): string => {
  if (!dateString) return 'N/A'

  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  } catch {
    return 'Invalid Date'
  }
}

// ✅ FIX: Use props.coupon instead of ref.code
const handleCopyCode = async () => {
  // ✅ Get code from props.coupon
  const code = props.coupon.code || 'NOCODE'
  // ✅ Get name from props.coupon.coupon
  const name = props.coupon.coupon?.couponName || 'Coupon'

  isCopying.value = true

  // ✅ Emit the copy event
  emit('copyCode', code, name)

  // ✅ Show feedback for 1.5 seconds
  setTimeout(() => {
    isCopying.value = false
  }, 1500)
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

/* Responsive grid */
@media (max-width: 768px) {
  .grid-cols-2 {
    grid-template-columns: 1fr 1fr;
  }
}

/* Pulse animation for available badge */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
</style>