<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="isLoading" class="flex justify-center items-center py-20">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p class="text-lg text-gray-600">Loading coupon details...</p>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="loadError && !isLoading" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-start gap-4">
          <i class="fas fa-exclamation-circle text-red-600 text-xl mt-1"></i>
          <div class="flex-1">
            <h3 class="text-red-900 font-semibold">Error Loading Coupon</h3>
            <p class="text-red-700 text-sm mt-1">{{ loadError }}</p>
          </div>
          <button 
            @click="loadError = null"
            class="text-red-600 hover:text-red-700"
          >
            <i class="fas fa-times text-lg"></i>
          </button>
        </div>
        <button 
          @click="fetchCouponDetail" 
          class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors inline-flex items-center gap-2"
        >
          <i class="fas fa-redo"></i>Try Again
        </button>
      </div>

      <!-- Coupon Details -->
      <div v-else-if="coupon" class="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <!-- ✅ Header Section -->
        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-8">
          <div class="flex-1">
            <h1 class="text-3xl font-bold text-blue-600 mb-2">
              {{ coupon.couponName }}
            </h1>
            <p class="text-gray-600 text-lg">{{ coupon.description }}</p>
          </div>

          <!-- ✅ Action Buttons -->
          <div class="mt-4 lg:mt-0 lg:ml-6 flex flex-col gap-3">
            <!-- For Superadmin -->
            <div v-if="isSuperadmin" class="flex flex-col gap-2">
              <RouterLink :to="`/coupon/edit/${coupon.couponId}`">
                <button class="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2 whitespace-nowrap">
                  <i class="fas fa-edit"></i> Edit Coupon
                </button>
              </RouterLink>
              <button
                @click="handleDelete"
                :disabled="isDeleting"
                class="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center justify-center gap-2 whitespace-nowrap disabled:bg-red-400"
              >
                <i v-if="!isDeleting" class="fas fa-trash"></i>
                <i v-else class="fas fa-spinner animate-spin"></i>
                {{ isDeleting ? 'Deleting...' : 'Delete Coupon' }}
              </button>
            </div>

            <!-- For Customer -->
            <div v-else-if="isCustomer">
              <button
                v-if="isPurchased"
                disabled
                class="w-full px-4 py-2 bg-green-100 text-green-700 rounded-lg font-medium cursor-not-allowed flex items-center justify-center gap-2"
              >
                <i class="fas fa-check-circle"></i>
                Already Purchased
              </button>
              <button
                v-else
                @click="handleOpenPurchaseModal"
                :disabled="!canPurchase"
                :class="[
                  'w-full px-4 py-2 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors whitespace-nowrap',
                  canPurchase
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                ]"
              >
                <i class="fas fa-shopping-cart"></i>
                {{ customerPoints >= coupon.points ? 'Purchase Now' : 'Insufficient Points' }}
              </button>
            </div>
          </div>
        </div>

        <!-- ✅ Discount Badge -->
        <div class="bg-gradient-to-r from-green-50 to-green-100 border border-green-200 rounded-lg p-6 mb-8">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-600 text-sm mb-2">
                <i class="fas fa-tag text-green-600 mr-2"></i>Discount Offer
              </p>
              <p class="text-4xl font-bold text-green-600">{{ coupon.percentOff }}%</p>
              <p class="text-gray-600 text-sm mt-1">Off on your accommodation booking</p>
            </div>
            <div class="text-green-200 opacity-50">
              <i class="fas fa-percentage text-6xl"></i>
            </div>
          </div>
        </div>

        <!-- ✅ Details Grid - 2 columns layout -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-6">
          <!-- Coupon ID -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-2">Coupon ID</p>
            <p class="text-gray-900 font-mono text-sm break-all">{{ coupon.couponId }}</p>
          </div>

          <!-- Coupon Name -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-2">Coupon Name</p>
            <p class="text-gray-900 font-medium">{{ coupon.couponName }}</p>
          </div>

          <!-- Description -->
          <div class="lg:col-span-2">
            <p class="text-sm font-medium text-blue-600 mb-2">Description</p>
            <p class="text-gray-900 leading-relaxed bg-gray-50 p-4 rounded-lg">
              {{ coupon.description }}
            </p>
          </div>

          <!-- Points Required -->
          <div>
            <p class="text-sm font-medium text-yellow-600 mb-2">
              <i class="fas fa-star text-yellow-500 mr-1"></i>Points Required
            </p>
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p class="text-3xl font-bold text-yellow-600">{{ coupon.points }}</p>
              <p class="text-gray-600 text-sm mt-1">loyalty points to purchase</p>
            </div>
          </div>

          <!-- Discount Percentage -->
          <div>
            <p class="text-sm font-medium text-green-600 mb-2">
              <i class="fas fa-percent text-green-500 mr-1"></i>Discount Percentage
            </p>
            <div class="bg-green-50 border border-green-200 rounded-lg p-4">
              <p class="text-3xl font-bold text-green-600">{{ coupon.percentOff }}%</p>
              <p class="text-gray-600 text-sm mt-1">discount on bookings</p>
            </div>
          </div>

          <!-- ✅ Customer Info Section (if customer) -->
          <template v-if="isCustomer">
            <!-- Your Loyalty Points -->
            <div>
              <p class="text-sm font-medium text-blue-600 mb-2">
                <i class="fas fa-coins text-blue-500 mr-1"></i>Your Loyalty Points
              </p>
              <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p class="text-3xl font-bold text-blue-600">{{ customerPoints }}</p>
                <p class="text-gray-600 text-sm mt-1">points available</p>
              </div>
            </div>

            <!-- Points After Purchase -->
            <div>
              <p class="text-sm font-medium text-purple-600 mb-2">
                <i class="fas fa-calculator text-purple-500 mr-1"></i>Points After Purchase
              </p>
              <div class="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <p class="text-3xl font-bold" :class="pointsAfterPurchase >= 0 ? 'text-purple-600' : 'text-red-600'">
                  {{ pointsAfterPurchase }}
                </p>
                <p class="text-gray-600 text-sm mt-1">points remaining</p>
              </div>
            </div>

            <!-- Purchase Status -->
            <div>
              <p class="text-sm font-medium text-gray-600 mb-2">
                <i class="fas fa-check-circle mr-1"></i>Purchase Status
              </p>
              <div v-if="isPurchased" class="bg-green-50 border border-green-200 rounded-lg p-4">
                <p class="text-green-600 font-semibold flex items-center gap-2">
                  <i class="fas fa-check-double"></i>
                  You own this coupon
                </p>
              </div>
              <div v-else class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p class="text-gray-600 font-semibold flex items-center gap-2">
                  <i class="fas fa-times-circle"></i>
                  Not yet purchased
                </p>
              </div>
            </div>

            <!-- Can Purchase Status -->
            <div>
              <p class="text-sm font-medium text-gray-600 mb-2">
                <i class="fas fa-info-circle mr-1"></i>Purchase Eligibility
              </p>
              <div v-if="canPurchase" class="bg-green-50 border border-green-200 rounded-lg p-4">
                <p class="text-green-600 font-semibold flex items-center gap-2">
                  <i class="fas fa-check"></i>
                  Ready to purchase
                </p>
              </div>
              <div v-else class="bg-red-50 border border-red-200 rounded-lg p-4">
                <p class="text-red-600 font-semibold flex items-center gap-2">
                  <i class="fas fa-times"></i>
                  {{ insufficientPointsReason }}
                </p>
              </div>
            </div>
          </template>

          <!-- ✅ Stats Section (for everyone) -->
          <div class="lg:col-span-2">
            <p class="text-sm font-medium text-gray-600 mb-4">
              <i class="fas fa-chart-bar text-gray-500 mr-2"></i>Coupon Benefits
            </p>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
              <!-- Example Discount on 1M -->
              <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
                <p class="text-gray-600 text-xs mb-1">Example: 1M Booking</p>
                <p class="text-lg font-bold text-blue-600">{{ formatCurrency(calculateDiscount(1000000)) }}</p>
                <p class="text-gray-600 text-xs mt-1">You save</p>
              </div>

              <!-- Example Discount on 5M -->
              <div class="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
                <p class="text-gray-600 text-xs mb-1">Example: 5M Booking</p>
                <p class="text-lg font-bold text-green-600">{{ formatCurrency(calculateDiscount(5000000)) }}</p>
                <p class="text-gray-600 text-xs mt-1">You save</p>
              </div>

              <!-- Example Discount on 10M -->
              <div class="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
                <p class="text-gray-600 text-xs mb-1">Example: 10M Booking</p>
                <p class="text-lg font-bold text-purple-600">{{ formatCurrency(calculateDiscount(10000000)) }}</p>
                <p class="text-gray-600 text-xs mt-1">You save</p>
              </div>

              <!-- Example Discount on 20M -->
              <div class="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border border-orange-200">
                <p class="text-gray-600 text-xs mb-1">Example: 20M Booking</p>
                <p class="text-lg font-bold text-orange-600">{{ formatCurrency(calculateDiscount(20000000)) }}</p>
                <p class="text-gray-600 text-xs mt-1">You save</p>
              </div>
            </div>
          </div>
        </div>

        <!-- ✅ Back Button -->
        <div class="mt-8 pt-6 border-t border-gray-200">
          <button 
            @click="goBack"
            class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors inline-flex items-center gap-2"
          >
            <i class="fas fa-arrow-left"></i> Back
          </button>
        </div>
      </div>
    </main>

    <!-- ✅ Purchase Modal -->
    <PurchaseCouponWindow
      :is-open="showPurchaseModal"
      :coupon="coupon!"
      :current-points="customerPoints"
      :customer-id="customerId"
      @close="showPurchaseModal = false"
      @purchase-success="handlePurchaseSuccess"
      @purchase-error="handlePurchaseError"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useAuthStore } from '@/components/stores/auth.store'
import { useLoyaltyStore } from '@/components/stores/loyalty/loyalty.store'
import PurchaseCouponWindow from '@/components/coupon/PurchaseCouponWindow.vue'
import type { CouponResponse } from '@/components/interfaces/loyalty.interface'
import { toast } from 'vue-sonner'

// Router & Route
const router = useRouter()
const route = useRoute()

// Stores
const authStore = useAuthStore()
const loyaltyStore = useLoyaltyStore()

// State
const coupon = ref<CouponResponse | null>(null)
const isLoading = ref(false)
const isDeleting = ref(false)
const loadError = ref<string | null>(null)
const showPurchaseModal = ref(false)
const customerPoints = ref(0)

// ✅ Get coupon ID from route
const couponId = computed(() => route.params.couponId as string)

// ✅ Check user role
const isSuperadmin = computed(() => {
  return authStore.isAuthenticated && authStore.user?.role === 'SUPERADMIN'
})

const isCustomer = computed(() => {
  return authStore.isAuthenticated && authStore.user?.role === 'CUSTOMER'
})

const customerId = computed(() => authStore.user?.id || '')

// ✅ Check if customer purchased this coupon
const isPurchased = computed(() => {
  if (!isCustomer.value || !coupon.value) return false
  return loyaltyStore.purchasedCoupons.some(c => c.couponId === coupon.value!.couponId)
})

// ✅ Check if customer can purchase
const canPurchase = computed(() => {
  return !isPurchased.value && customerPoints.value >= coupon.value!.points
})

// ✅ Calculate points after purchase
const pointsAfterPurchase = computed(() => {
  if (!coupon.value) return 0
  return customerPoints.value - coupon.value.points
})

// ✅ Insufficient points reason
const insufficientPointsReason = computed(() => {
  if (!coupon.value) return 'Cannot purchase'
  if (isPurchased.value) return 'Already purchased'
  if (customerPoints.value < coupon.value.points) {
    return `Need ${coupon.value.points - customerPoints.value} more points`
  }
  return 'Cannot purchase'
})

// Methods
const fetchCouponDetail = async () => {
  isLoading.value = true
  loadError.value = null

  try {
    console.log('🔄 Fetching coupon detail...')
    console.log('Route params:', route.params)
    console.log('Coupon ID from route:', couponId.value)
    console.log('Is valid UUID:', /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(couponId.value))

    if (!couponId.value || couponId.value.trim() === '') {
      throw new Error('Coupon ID is required')
    }

    // ✅ Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(couponId.value)) {
      throw new Error(`Invalid Coupon ID format: ${couponId.value}`)
    }

    console.log('✅ Valid coupon ID, fetching from store...')
    const result = await loyaltyStore.getCouponDetail(couponId.value)

    if (!result) {
      throw new Error('Coupon detail is null or undefined')
    }

    coupon.value = result
    console.log('✅ Coupon detail loaded:', result)

  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to load coupon details'
    loadError.value = errorMsg
    console.error('❌ Error fetching coupon:', err)
    console.error('❌ Full error details:', err)
  } finally {
    isLoading.value = false
  }
}

// ✅ Load customer loyalty points
const loadCustomerLoyaltyPoints = async () => {
  if (!isCustomer.value || !customerId.value) return

  try {
    console.log('🔄 Loading loyalty points for customer:', customerId.value)

    const points = await loyaltyStore.getLoyaltyPoints(customerId.value)
    if (points) {
      customerPoints.value = points.points
      console.log('✅ Loyalty points loaded:', points.points)
    }
  } catch (err) {
    console.error('❌ Error loading loyalty points:', err)
  }
}

const handleOpenPurchaseModal = () => {
  console.log('🛒 Opening purchase modal')
  showPurchaseModal.value = true
}

const handlePurchaseSuccess = async (couponName: string) => {
  console.log('✅ Purchase success:', couponName)
  toast.success(`Successfully purchased "${couponName}"!`)

  // Reload customer points
  await loadCustomerLoyaltyPoints()

  // Reload purchased coupons
  if (customerId.value) {
    await loyaltyStore.getAllPurchasedCoupons(customerId.value)
  }

  // Close modal
  showPurchaseModal.value = false
}

const handlePurchaseError = (error: string) => {
  console.error('❌ Purchase error:', error)
  toast.error('Purchase Failed', { description: error })
}

const handleDelete = async () => {
  if (!coupon.value) return

  const confirmed = confirm(`Are you sure you want to delete "${coupon.value.couponName}"?`)
  if (!confirmed) return

  isDeleting.value = true

  try {
    console.log('🗑️ Deleting coupon:', coupon.value.couponId)

    // Assume store has deleteCoupon method, or call API directly
    const response = await fetch(
      `${import.meta.env.VITE_API_URL}/loyalty/coupons/${coupon.value.couponId}`,
      {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      }
    )

    if (!response.ok) {
      throw new Error(`Failed to delete coupon: ${response.statusText}`)
    }

    toast.success('Coupon deleted successfully!')
    console.log('✅ Coupon deleted')

    // Redirect to coupon list
    router.push('/coupon')

  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to delete coupon'
    console.error('❌ Error deleting coupon:', err)
    toast.error('Delete Failed', { description: errorMsg })
  } finally {
    isDeleting.value = false
  }
}

const goBack = () => {
  router.back()
}

// ✅ Utility: Calculate discount amount
const calculateDiscount = (bookingAmount: number): number => {
  if (!coupon.value) return 0
  return (bookingAmount * coupon.value.percentOff) / 100
}

// ✅ Utility: Format currency
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount)
}

// Lifecycle
onMounted(async () => {
  console.log('🎯 DetailCouponView mounted')
  console.log('👤 User role:', authStore.user?.role)

  if (!authStore.isAuthenticated) {
    console.warn('⚠️ User not authenticated')
    router.push('/login')
    return
  }

  // Load coupon details
  await fetchCouponDetail()

  // Load customer loyalty points if customer
  if (isCustomer.value) {
    await loadCustomerLoyaltyPoints()
  }
})
</script>

<style scoped>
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