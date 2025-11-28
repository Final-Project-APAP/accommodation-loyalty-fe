<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- ✅ Header with Title -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">My Coupons</h1>
        <p class="text-gray-600 mt-2">View and use coupons you've purchased with loyalty points</p>
      </div>

      <!-- ✅ Back Button to Coupons -->
      <div class="mb-6">
        <RouterLink 
          to="/coupon"
          class="inline-flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <i class="fas fa-arrow-left"></i> Browse More Coupons
        </RouterLink>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex justify-center items-center py-20">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p class="text-gray-600">Loading your coupons...</p>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="displayError && !isLoading" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <i class="fas fa-exclamation-circle text-red-600 text-xl mr-4"></i>
            <div>
              <h3 class="text-red-900 font-semibold">Error Loading Coupons</h3>
              <p class="text-red-700 text-sm mt-1">{{ displayError }}</p>
            </div>
          </div>
          <button 
            @click="displayError = null"
            class="text-red-600 hover:text-red-700 text-xl"
          >
            <i class="fas fa-times"></i>
          </button>
        </div>
        <button 
          @click="loadPurchasedCoupons" 
          class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <i class="fas fa-redo mr-2"></i>Try Again
        </button>
      </div>

      <!-- Empty State -->
      <div v-else-if="!isLoading && !displayError && purchasedCoupons.length === 0" class="text-center py-20">
        <i class="fas fa-ticket-alt text-6xl text-gray-300 mb-6 block"></i>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">No Coupons Purchased Yet</h3>
        <p class="text-gray-600 mb-6">You haven't purchased any coupons yet. Use your loyalty points to get discounts!</p>
        <RouterLink to="/coupon">
          <button class="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center justify-center text-lg font-medium">
            <i class="fas fa-shopping-cart mr-3"></i>Purchase Coupons
          </button>
        </RouterLink>
      </div>

      <!-- ✅ Purchased Coupons Grid -->
      <div v-else class="space-y-8">
        <!-- Statistics Section -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <!-- Total Purchased -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Total Purchased</p>
                <p class="text-3xl font-bold text-gray-900">{{ purchasedCoupons.length }}</p>
              </div>
              <div class="p-3 bg-blue-100 rounded-full">
                <i class="fas fa-shopping-bag text-blue-600 text-xl"></i>
              </div>
            </div>
          </div>

          <!-- Coupons Used -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Already Used</p>
                <p class="text-3xl font-bold text-green-600">{{ usedCouponsCount }}</p>
              </div>
              <div class="p-3 bg-green-100 rounded-full">
                <i class="fas fa-check-double text-green-600 text-xl"></i>
              </div>
            </div>
          </div>

          <!-- Coupons Available -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Available to Use</p>
                <p class="text-3xl font-bold text-orange-600">{{ availableCouponsCount }}</p>
              </div>
              <div class="p-3 bg-orange-100 rounded-full">
                <i class="fas fa-ticket-alt text-orange-600 text-xl"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Filter/Sort Section -->
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-bold text-gray-900">
            <i class="fas fa-list mr-2"></i>Your Coupons ({{ purchasedCoupons.length }})
          </h2>
          <div class="flex gap-2">
            <button
              @click="filterBy = 'all'"
              :class="['px-4 py-2 rounded-lg font-medium transition-colors', 
                filterBy === 'all' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300']"
            >
              <i class="fas fa-th mr-2"></i>All
            </button>
            <button
              @click="filterBy = 'unused'"
              :class="['px-4 py-2 rounded-lg font-medium transition-colors', 
                filterBy === 'unused' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300']"
            >
              <i class="fas fa-hourglass-end mr-2"></i>Unused
            </button>
            <button
              @click="filterBy = 'used'"
              :class="['px-4 py-2 rounded-lg font-medium transition-colors', 
                filterBy === 'used' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300']"
            >
              <i class="fas fa-check-circle mr-2"></i>Used
            </button>
          </div>
        </div>

        <!-- Purchased Coupons Grid - 3 columns -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <PurchasedCouponCard
            v-for="coupon in filteredCoupons"
            :key="coupon.id"
            :coupon="coupon"
            @copy-code="handleCopyCode"
          />
        </div>
      </div>
    </main>

    <!-- ✅ Copy Success Toast -->
    <transition name="fade">
      <div v-if="copySuccessMessage" class="fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 z-50">
        <i class="fas fa-check-circle"></i>
        {{ copySuccessMessage }}
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/components/stores/auth.store'
import { useLoyaltyStore } from '@/components/stores/loyalty/loyalty.store'
import PurchasedCouponCard from '@/components/coupon/PurchasedCouponCard.vue'
import type { PurchasedCoupon, CouponResponse } from '@/components/interfaces/loyalty.interface'

// Stores
const authStore = useAuthStore()
const loyaltyStore = useLoyaltyStore()

// State
const displayError = ref<string | null>(null)
const copySuccessMessage = ref<string | null>(null)
const filterBy = ref<'all' | 'used' | 'unused'>('all')
const purchasedCoupons = ref<(PurchasedCoupon & { coupon?: CouponResponse })[]>([])

// ✅ Check if customer
const isCustomer = computed(() => {
  return authStore.isAuthenticated && authStore.user?.role === 'CUSTOMER'
})

const customerId = computed(() => authStore.user?.id || '')

// ✅ Check if loading
const isLoading = computed(() => loyaltyStore.isLoading)

// ✅ Statistics
const usedCouponsCount = computed(() => {
  return purchasedCoupons.value.filter(c => c.usedDate !== null).length
})

const availableCouponsCount = computed(() => {
  return purchasedCoupons.value.filter(c => c.usedDate === null).length
})

// ✅ Filter coupons
const filteredCoupons = computed(() => {
  if (filterBy.value === 'used') {
    return purchasedCoupons.value.filter(c => c.usedDate !== null)
  } else if (filterBy.value === 'unused') {
    return purchasedCoupons.value.filter(c => c.usedDate === null)
  }
  return purchasedCoupons.value
})

// Methods
const loadPurchasedCoupons = async () => {
  displayError.value = null

  try {
    console.log('🔄 Loading purchased coupons for customer:', customerId.value)

    if (!customerId.value) {
      throw new Error('Customer ID not found')
    }

    // ✅ Load purchased coupons - ini harusnya return array of coupons dengan detail
    const coupons = await loyaltyStore.getAllPurchasedCoupons(customerId.value)
    
    console.log('✅ Purchased coupons loaded:', coupons)

    // ✅ Map coupons properly
    purchasedCoupons.value = coupons.map((coupon: any) => ({
      id: coupon.id || coupon.couponId || '',
      code: coupon.code || '', // ✅ Make sure code exists
      customerId: customerId.value,
      couponId: coupon.couponId || '',
      purchasedDate: coupon.purchasedDate || new Date().toISOString(),
      usedDate: coupon.usedDate || null,
      coupon: coupon // ✅ Include full coupon object if available
    })) as any

  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to load purchased coupons'
    displayError.value = errorMsg
    console.error('❌ Error loading purchased coupons:', err)
  }
}

const handleCopyCode = (couponCode: string, couponName: string) => {
  console.log('📋 Copying coupon code:', couponCode)

  // Copy to clipboard
  navigator.clipboard.writeText(couponCode)
    .then(() => {
      copySuccessMessage.value = `Copied "${couponCode}" to clipboard! 📋`
      
      // Clear message after 3 seconds
      setTimeout(() => {
        copySuccessMessage.value = null
      }, 3000)
    })
    .catch((err) => {
      console.error('❌ Failed to copy:', err)
      displayError.value = 'Failed to copy coupon code'
    })
}

// Lifecycle
onMounted(async () => {
  console.log('🎯 PurchasedCouponView mounted')
  console.log('👤 User role:', authStore.user?.role)

  if (!authStore.isAuthenticated) {
    displayError.value = 'Please log in to view your purchased coupons'
    console.warn('⚠️ User not authenticated')
    return
  }

  if (!isCustomer.value) {
    displayError.value = 'Only customers can view purchased coupons'
    console.warn('⚠️ User is not a customer')
    return
  }

  await loadPurchasedCoupons()
})
</script>

<style scoped>
/* Fade transition for toast */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Smooth animations */
div {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>