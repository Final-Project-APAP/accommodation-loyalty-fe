<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="isLoading" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span class="ml-4 text-lg text-gray-600">Loading booking details...</span>
      </div>

      <!-- Error State -->
      <div v-else-if="bookingStore.error" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-center">
          <svg class="w-6 h-6 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
          </svg>
          <div>
            <h3 class="text-red-800 font-medium">Error Loading Booking Details</h3>
            <p class="text-red-700 mt-1">{{ bookingStore.error }}</p>
          </div>
        </div>
        <button 
          @click="retryFetch" 
          class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>

      <!-- Booking Details -->
      <div v-else-if="booking" class="bg-white rounded-lg shadow-sm border border-gray-200 p-8 relative">
        <!-- ✅ Enhanced loading overlay -->
        <Transition
          enter-active-class="transition-opacity duration-300"
          leave-active-class="transition-opacity duration-300"
          enter-from-class="opacity-0"
          leave-to-class="opacity-0"
        >
          <div v-if="isRefreshing" class="absolute inset-0 bg-white bg-opacity-90 flex items-center justify-center rounded-lg z-10">
            <div class="flex flex-col items-center">
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
              <span class="text-blue-600 font-medium">Updating booking data...</span>
              <span class="text-blue-400 text-sm mt-1">Please wait</span>
            </div>
          </div>
        </Transition>

        <!-- ✅ Header with enhanced status display -->
        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-8">
          <div class="flex-1">
            <h1 class="text-3xl font-bold text-blue-600 mb-4">
              Booking Details {{ booking.bookingId }}
            </h1>
            
            <!-- ✅ Status Badge with timestamp -->
            <div class="flex items-center gap-4">
              <BookingStatusBadge :status="booking.bookingStatus" />
            </div>
          </div>

          <!-- ✅ Action Buttons with proper loading state -->
          <div class="mt-4 lg:mt-0 lg:ml-6 flex flex-col gap-3">
            <!-- ✅ Give Review Button - WITH REVIEW CHECK -->
            <router-link
              v-if="canGiveReview"
              :to="{ name: 'CreateReview', query: { bookingId: booking.bookingId } }"
              class="px-4 py-2 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors font-medium text-sm flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <i class="fas fa-star"></i> Give Review
            </router-link>

            <!-- ✅ Tooltip jika tidak bisa give review -->
            <div
              v-else-if="reviewStatusMessage"
              class="text-xs text-gray-500 text-center px-2 py-2 bg-gray-50 border border-gray-200 rounded-lg"
            >
              <i class="fas fa-info-circle mr-1"></i>
              {{ reviewStatusMessage }}
            </div>

            <!-- Other Action Buttons -->
            <BookingActionButtons
              :booking-status="booking.bookingStatus"
              :booking-id="booking.bookingId"
              :refund="booking.refund"
              :loading="isRefreshing"
              @payment-success="handlePaymentSuccess"
              @cancel-success="handleCancelSuccess"
              @refund-success="handleRefundSuccess"
              @action-completed="handleActionCompleted"
            />
          </div>
        </div>

        <!-- Booking Information Grid - Layout sesuai gambar -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-6 relative">
          <!-- Property Name -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-1">Property Name</p>
            <p class="text-gray-900 font-medium">{{ booking.propertyName }}</p>
          </div>

          <!-- Room Name -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-1">Room Name</p>
            <p class="text-gray-900 font-medium">{{ booking.roomName }}</p>
          </div>

          <!-- Customer ID -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-1">Customer ID</p>
            <p class="text-gray-900 font-mono text-sm">{{ booking.customerId }}</p>
          </div>

          <!-- Customer Name -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-1">Customer Name</p>
            <p class="text-gray-900 font-medium">{{ booking.customerName }}</p>
          </div>

          <!-- Customer Email -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-1">Customer Email</p>
            <p class="text-gray-900">{{ booking.customerEmail }}</p>
          </div>

          <!-- Customer Phone -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-1">Customer Phone</p>
            <p class="text-gray-900">{{ booking.customerPhone }}</p>
          </div>

          <!-- Check-In -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-1">Check-In</p>
            <p class="text-gray-900 font-medium">{{ formatDateTime(booking.checkInDate) }}</p>
          </div>

          <!-- Check-Out -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-1">Check-Out</p>
            <p class="text-gray-900 font-medium">{{ formatDateTime(booking.checkOutDate) }}</p>
          </div>

          <!-- Total Days (Left) -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-1">Total Days</p>
            <p class="text-gray-900 font-medium">{{ booking.totalDays }}</p>
          </div>

          <!-- Total Days (Right) - Duplicate sesuai gambar -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-1">Total Days</p>
            <p class="text-gray-900 font-medium">{{ booking.totalDays }}</p>
          </div>

          <!-- Breakfast -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-1">Breakfast</p>
            <p class="text-gray-900 font-medium">
              {{ booking.breakfast ? 'Included' : 'Not Included' }}
            </p>
          </div>

          <!-- Total Price -->
          <div>
            <p class="text-sm font-medium text-green-600 mb-1">Total Price</p>
            <p class="text-xl font-bold text-green-600">{{ formatCurrency(booking.totalPrice) }}</p>
          </div>

          <!-- Refund (Show only for status 4) -->
          <div v-if="booking.bookingStatus === 3 && booking.refund > 0">
            <p class="text-sm font-medium text-yellow-600 mb-1">Refund</p>
            <p class="text-xl font-bold text-yellow-600">{{ formatCurrency(booking.refund) }}</p>
          </div>

          <div v-if="booking.extraPay > 0">
            <p class="text-sm font-medium text-orange-600 mb-1">Extra Pay</p>
            <p class="text-xl font-bold text-orange-600">{{ formatCurrency(booking.extraPay) }}</p>
          </div>

          <!-- Created Date -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-1">Created Date</p>
            <p class="text-gray-900">{{ formatDateTime(booking.createdAt) }}</p>
          </div>

          <!-- Updated Date -->
          <div class="lg:col-start-1">
            <p class="text-sm font-medium text-blue-600 mb-1">Updated Date</p>
            <p class="text-gray-900">{{ formatDateTime(booking.updatedAt) }}</p>
          </div>
        </div>

        <!-- Back Button -->
        <div class="mt-8 pt-6 border-t border-gray-200">
          <button 
            @click="goBack"
            class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            Back
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAccommodationBookingStore } from '@/stores/accommodationbooking/accommodationbooking.store'
import { useReviewStore } from '@/stores/review/review.store'  // ✅ ADD
import BookingActionButtons from '@/components/accommodationbooking/BookingActionButtons.vue'
import BookingStatusBadge from '@/components/accommodationbooking/BookingStatusBadge.vue'
import type { AccommodationBookingDetailResponse } from '@/interfaces/accommodationbooking.interface'
import { toast } from 'vue-sonner'

// Router & Route
const route = useRoute()
const router = useRouter()

// Stores
const bookingStore = useAccommodationBookingStore()
const reviewStore = useReviewStore()  // ✅ ADD

// State
const booking = ref<AccommodationBookingDetailResponse | null>(null)
const isRefreshing = ref(false)
const isLoadingReviews = ref(false)  // ✅ ADD
const billId = ref<string | null>(null) // State - ADD THIS

// ✅ Computed untuk loading states
const isLoading = computed(() => bookingStore.loading && !isRefreshing.value)

// ✅ Check if checkout date has passed
const isCheckoutPassed = computed(() => {
  if (!booking.value) return false
  
  const checkoutDate = new Date(booking.value.checkOutDate)
  const today = new Date()
  
  // Set time to start of day untuk comparison yang akurat
  today.setHours(0, 0, 0, 0)
  checkoutDate.setHours(0, 0, 0, 0)
  
  return checkoutDate < today
})

// ✅ ADD: Check if review sudah ada untuk booking ini
const hasExistingReview = computed(() => {
  if (!booking.value) return false
  
  console.log('🔍 Checking existing reviews:')
  console.log('  📊 Total reviews in store:', reviewStore.reviews.length)
  console.log('  🆔 Current booking ID:', booking.value.bookingId)
  
  // Cek apakah ada review dengan booking id yang sama
  const existingReview = reviewStore.reviews.find(review => {
    console.log('  📝 Checking review:', {
      reviewId: review.reviewId.substring(0, 8),
      accommodationId: review.accommodationId,
      customerId: review.customerId,
      propertyId: review.propertyId
    })
    
    return review.accommodationId === booking.value?.bookingId
  })
  
  if (existingReview) {
    console.log('✅ Found existing review:', existingReview.reviewId.substring(0, 8))
    return true
  }
  
  console.log('❌ No existing review found')
  return false
})

// ✅ Check if user can give review
const canGiveReview = computed(() => {
  if (!booking.value) return false
  
  const isStatus1 = booking.value.bookingStatus === 1
  const checkoutPassed = isCheckoutPassed.value
  const noExistingReview = !hasExistingReview.value  // ✅ ADD check
  
  console.log('🔍 Review eligibility check:', {
    bookingStatus: booking.value.bookingStatus,
    isStatus1,
    checkoutDate: booking.value.checkOutDate,
    isCheckoutPassed: checkoutPassed,
    hasExistingReview: hasExistingReview.value,
    noExistingReview,
    canReview: isStatus1 && checkoutPassed && noExistingReview  // ✅ Updated logic
  })
  
  return isStatus1 && checkoutPassed && noExistingReview
})

// ✅ ADD: Helper untuk cek review status message
const reviewStatusMessage = computed(() => {
  if (!booking.value) return ''
  
  if (!isStatus1) return 'Review available for confirmed bookings only'
  if (!isCheckoutPassed.value) return `Review available after checkout on ${formatDate(booking.value.checkOutDate)}`
  if (hasExistingReview.value) return 'Review already submitted for this property'
  
  return ''
})

// ✅ ADD: Check if status is 1
const isStatus1 = computed(() => {
  return booking.value?.bookingStatus === 1
})

// Methods
const fetchBookingDetails = async () => {
  try {
    const bookingId = route.params.id as string
    if (!bookingId) {
      throw new Error('Booking ID is required')
    }

    const result = await bookingStore.fetchBookingById(bookingId)
    booking.value = result
    
    console.log('📊 Booking loaded:', {
      bookingId: result.bookingId,
      status: result.bookingStatus,
      checkoutDate: result.checkOutDate,
    })

    // ✅ ADD: Load reviews untuk check existing review
    await loadCustomerReviews(result.customerId)
    
  } catch (error) {
    console.error('Failed to fetch booking details:', error)
  }
}

// ✅ ADD: Load reviews by customer ID
const loadCustomerReviews = async (customerId: string) => {
  try {
    isLoadingReviews.value = true
    console.log('📚 Loading reviews for customer:', customerId)
    
    await reviewStore.getAllReviewsByCustomerId(customerId)
    
    console.log('✅ Reviews loaded:', {
      total: reviewStore.reviews.length,
      hasReview: hasExistingReview.value
    })
  } catch (error) {
    console.error('Failed to load customer reviews:', error)
    // Don't show error toast - ini adalah background check
  } finally {
    isLoadingReviews.value = false
  }
}

// ✅ Dedicated refresh method untuk after actions
const refreshBookingData = async () => {
  try {
    isRefreshing.value = true
    console.log('🔄 Refreshing booking data after action...')
    
    const bookingId = route.params.id as string
    if (!bookingId) {
      console.error('❌ No booking ID found in route')
      return
    }

    // Clear any previous errors
    bookingStore.clearError()

    // Fetch fresh data from API
    const result = await bookingStore.fetchBookingById(bookingId)
    
    if (result) {
      booking.value = result
      
      // ✅ Refresh reviews juga
      await loadCustomerReviews(result.customerId)
      
      console.log('✅ Booking data refreshed successfully:', {
        bookingId: result.bookingId,
        newStatus: result.bookingStatus,
        refund: result.refund,
        extraPay: result.extraPay,
        updatedAt: result.updatedAt
      })
    } else {
      console.error('❌ No data returned from fetchBookingById')
    }
    
  } catch (error) {
    console.error('❌ Failed to refresh booking data:', error)
    toast.error('Failed to refresh booking data')
  } finally {
    isRefreshing.value = false
  }
}

const retryFetch = async () => {
  await fetchBookingDetails()
}

const goBack = () => {
  router.back()
}

// Event Handlers
const handlePaymentSuccess = (billIdParam: string) => {
  try {
    // ✅ Terima billId dari emit event
    if (!billIdParam) {
      console.error('❌ Bill ID is missing')
      toast.error('Payment error: Bill ID not found')
      return
    }

    // ✅ Token sudah ada di localStorage
    const billFEUrl = import.meta.env.VITE_BILL_FE || 'http://localhost:5175'
    
    // ✅ Redirect ke Bill FE via auth-callback
    const redirectUrl = `${billFEUrl}/auth-callback?redirect=${encodeURIComponent(`/bills/${billIdParam}`)}`
    
    console.log('💳 Payment success, redirecting to:', {
      billId: billIdParam,
      redirectUrl: redirectUrl
    })
    
    window.location.href = redirectUrl
    
  } catch (error) {
    console.error('❌ Payment redirect error:', error)
    toast.error('Failed to process payment redirect')
  }
}

const handleCancelSuccess = async () => {
  console.log('🎉 Cancellation successful - refreshing data...')
  toast.success('Booking cancelled! Updating data...')
  await refreshBookingData()
  console.log('✅ Cancellation flow completed')
}

const handleRefundSuccess = async () => {
  console.log('🎉 Refund successful - refreshing data...')
  toast.success('Refund processed! Updating data...')
  await refreshBookingData()
  console.log('✅ Refund flow completed')
}

const handleActionCompleted = async () => {
  console.log('🎉 Generic action completed - refreshing data...')
  await refreshBookingData()
}

// Utility functions
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount)
}

const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date)
  } catch {
    return dateString
  }
}

const formatDateTime = (dateString: string): string => {
  try {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('id-ID', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(date)
  } catch {
    return dateString
  }
}

// Lifecycle
onMounted(async () => {
  await fetchBookingDetails()
})
</script>