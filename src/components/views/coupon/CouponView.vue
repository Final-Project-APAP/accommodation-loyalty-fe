<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- ✅ Header with Title -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Available Coupons</h1>
        <p class="text-gray-600 mt-2">Browse and purchase coupons to save on your bookings</p>
      </div>

      <!-- ✅ Create Coupon Button - Only show for SUPERADMIN -->
      <div v-if="isSuperadmin" class="flex justify-end mb-6">
        <RouterLink to="/coupon/create">
          <button class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
            <i class="fas fa-plus mr-2"></i>
            Create New Coupon
          </button>
        </RouterLink>
      </div>

      <!-- ✅ Loyalty Points Info - For CUSTOMER -->
      <div v-if="isCustomer && !isLoading" class="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg shadow-md p-6 mb-8">
        <div class="flex items-center justify-between">
          <div>
            <p class="text-blue-100 text-sm">Your Loyalty Points</p>
            <p class="text-4xl font-bold">{{ loyaltyStore.totalPoints }}</p>
            <p class="text-blue-100 text-sm mt-2">
              <i class="fas fa-coins mr-2"></i>Use your points to purchase coupons
            </p>
          </div>
          <div class="text-6xl opacity-20">
            <i class="fas fa-gem"></i>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex justify-center items-center py-20">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p class="text-gray-600">Loading coupons...</p>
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
          @click="loadCoupons" 
          class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <i class="fas fa-redo mr-2"></i>Try Again
        </button>
      </div>

      <!-- Empty State -->
      <div v-else-if="!isLoading && !displayError && loyaltyStore.allCoupons.length === 0" class="text-center py-20">
        <i class="fas fa-gift text-6xl text-gray-300 mb-6 block"></i>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">No Coupons Available</h3>
        <p class="text-gray-600 mb-6">There are currently no coupons available. Please check back later.</p>
        <RouterLink v-if="isSuperadmin" to="/coupon/create">
          <button class="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center justify-center text-lg font-medium">
            <i class="fas fa-plus mr-3"></i>Create First Coupon
          </button>
        </RouterLink>
      </div>

      <!-- ✅ Coupons Grid - 3 columns horizontal -->
      <div v-else class="space-y-8">
        <!-- Statistics Section -->
        <div v-if="isCustomer" class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <!-- Total Coupons -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Total Coupons</p>
                <p class="text-3xl font-bold text-gray-900">{{ loyaltyStore.totalCoupons }}</p>
              </div>
              <div class="p-3 bg-blue-100 rounded-full">
                <i class="fas fa-ticket-alt text-blue-600 text-xl"></i>
              </div>
            </div>
          </div>

          <!-- Purchased Coupons -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">My Coupons</p>
                <p class="text-3xl font-bold text-green-600">{{ loyaltyStore.totalPurchasedCoupons }}</p>
              </div>
              <div class="p-3 bg-green-100 rounded-full">
                <i class="fas fa-check-circle text-green-600 text-xl"></i>
              </div>
            </div>
          </div>

          <!-- Average Discount -->
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-gray-600">Avg. Discount</p>
                <p class="text-3xl font-bold text-orange-600">
                  {{ averageDiscount.toFixed(0) }}<span class="text-sm">%</span>
                </p>
              </div>
              <div class="p-3 bg-orange-100 rounded-full">
                <i class="fas fa-percent text-orange-600 text-xl"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Coupons Grid -->
        <div>
          <h2 class="text-xl font-bold text-gray-900 mb-6">
            <i class="fas fa-gift mr-2"></i>Available Coupons
          </h2>
          
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <CouponCard
              v-for="coupon in loyaltyStore.allCoupons"
              :key="coupon.couponId"
              :coupon="coupon"
              :is-superadmin="isSuperadmin"
              :is-customer="isCustomer"
              :customer-id="customerId"
              :customer-points="loyaltyStore.totalPoints"
              :purchased-coupon-ids="purchasedCouponIds"
              @purchase-success="handlePurchaseSuccess"
              @purchase-error="handlePurchaseError"
              @edit="handleEditCoupon"
            />
          </div>
        </div>
      </div>
    </main>

    <!-- ✅ Purchase Success Toast -->
    <transition name="fade">
      <div v-if="successMessage" class="fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 z-50">
        <i class="fas fa-check-circle"></i>
        {{ successMessage }}
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/components/stores/auth.store'
import { useLoyaltyStore } from '@/components/stores/loyalty/loyalty.store'
import CouponCard from '@/components/coupon/CouponCard.vue'

// Stores
const authStore = useAuthStore()
const loyaltyStore = useLoyaltyStore()

// State
const displayError = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const purchasedCouponIds = ref<Set<string>>(new Set())

// ✅ Check user roles
const isSuperadmin = computed(() => {
  console.log('🔍 Checking if SUPERADMIN:', authStore.user?.role)
  return authStore.isAuthenticated && authStore.user?.role === 'SUPERADMIN'
})

const isCustomer = computed(() => {
  console.log('🔍 Checking if CUSTOMER:', authStore.user?.role)
  return authStore.isAuthenticated && authStore.user?.role === 'CUSTOMER'
})

const customerId = computed(() => authStore.user?.id || '')

// ✅ Calculate average discount
const averageDiscount = computed(() => {
  if (loyaltyStore.allCoupons.length === 0) return 0
  const total = loyaltyStore.allCoupons.reduce((sum, coupon) => sum + coupon.percentOff, 0)
  return total / loyaltyStore.allCoupons.length
})

// ✅ Check if loading
const isLoading = computed(() => loyaltyStore.isLoading)

// Methods
const loadCoupons = async () => {
  displayError.value = null

  try {
    console.log('🔄 Loading coupons...')
    await loyaltyStore.getAllCoupons()

    // Load purchased coupons jika customer
    if (isCustomer.value && customerId.value) {
      await loyaltyStore.getAllPurchasedCoupons(customerId.value)
      await loyaltyStore.getLoyaltyPoints(customerId.value)
      
      // Create set of purchased coupon IDs
      purchasedCouponIds.value = new Set(
        loyaltyStore.purchasedCoupons.map(c => c.couponId)
      )
    }

    console.log('✅ Coupons loaded successfully')
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to load coupons'
    displayError.value = errorMsg
    console.error('❌ Error loading coupons:', err)
  }
}

const handlePurchaseSuccess = (couponId: string, couponName: string) => {
  console.log('✅ Coupon purchased:', couponName)
  successMessage.value = `Successfully purchased "${couponName}"! 🎉`
  
  // Add to purchased set
  purchasedCouponIds.value.add(couponId)
  
  // Clear message after 3 seconds
  setTimeout(() => {
    successMessage.value = null
  }, 3000)
}

const handlePurchaseError = (errorMsg: string) => {
  console.error('❌ Purchase error:', errorMsg)
  displayError.value = errorMsg
}

const handleEditCoupon = (couponId: string) => {
  console.log('✏️ Edit coupon:', couponId)
  // Navigate to edit page
  // router.push(`/coupon/edit/${couponId}`)
}

// Lifecycle
onMounted(async () => {
  console.log('🎯 CouponView mounted')
  console.log('👤 User role:', authStore.user?.role)

  if (!authStore.isAuthenticated) {
    displayError.value = 'Please log in to view coupons'
    console.warn('⚠️ User not authenticated')
    return
  }

  await loadCoupons()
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