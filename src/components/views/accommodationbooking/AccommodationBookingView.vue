<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div v-if="isCustomer" class="flex justify-between items-center mb-6">
        <RouterLink to="/bookings/create">
          <button class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            Add Booking
          </button>
        </RouterLink>
      </div>

      <BookingFilters
        :loading="bookingStore.loading"
        :initial-filters="currentFilters"
        @filter-change="handleFilterChange"
        @clear-filters="handleClearFilters"
      />

      <div v-if="!isEmptyState" class="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <!-- Total Bookings -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Total Bookings</p>
              <p class="text-2xl font-bold text-gray-900">{{ bookingStore.totalBookings }}</p>
            </div>
            <div class="p-3 bg-blue-100 rounded-full">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
        </div>
      
        <!-- Waiting Payment -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Waiting Payment</p>
              <p class="text-2xl font-bold text-yellow-600">{{ bookingStore.waitingBookings.length }}</p>
            </div>
            <div class="p-3 bg-yellow-100 rounded-full">
              <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      
        <!-- Confirmed -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Confirmed</p>
              <p class="text-2xl font-bold text-green-600">{{ bookingStore.confirmedBookings.length }}</p>
            </div>
            <div class="p-3 bg-green-100 rounded-full">
              <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
        </div>
      
        <!-- Done -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Done</p>
              <p class="text-2xl font-bold text-blue-600">{{ bookingStore.doneBookings.length }}</p>
            </div>
            <div class="p-3 bg-blue-100 rounded-full">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      
        <!-- Cancelled -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Cancelled</p>
              <p class="text-2xl font-bold text-red-600">{{ bookingStore.cancelledBookings.length }}</p>
            </div>
            <div class="p-3 bg-red-100 rounded-full">
              <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          </div>
        </div>
      
        <!-- Request Refund -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Request Refund</p>
              <p class="text-2xl font-bold text-purple-600">{{ bookingStore.refundRequestBookings.length }}</p>
            </div>
            <div class="p-3 bg-purple-100 rounded-full">
              <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="bookingStore.loading" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span class="ml-4 text-lg text-gray-600">Loading bookings...</span>
      </div>

      <div v-else-if="bookingStore.error && !isEmptyState" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-center">
          <svg class="w-6 h-6 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
          </svg>
          <div>
            <h3 class="text-red-800 font-medium">Error Loading Bookings</h3>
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

      <div v-else-if="isEmptyState" class="text-center py-20">
        <svg class="w-24 h-24 text-gray-300 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
        </svg>
        
        <div v-if="hasActiveFilters">
          <h3 class="text-xl font-semibold text-gray-900 mb-3">No Bookings Match Your Filters</h3>
          <p class="text-gray-600 mb-6 max-w-md mx-auto">
            Try adjusting your search criteria or removing some filters to see more results.
          </p>
          <div class="flex flex-col sm:flex-row gap-3 justify-center">
            <button 
              @click="handleClearFilters"
              class="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors inline-flex items-center justify-center"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Clear Filters
            </button>
            <RouterLink v-if="isCustomer" to="/bookings/create">
              <button class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center justify-center">
                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                </svg>
                Add New Booking
              </button>
            </RouterLink>
          </div>
        </div>
        
        <!-- ✅ No bookings exist at all -->
        <div v-else>
          <h3 class="text-xl font-semibold text-gray-900 mb-3">
            {{ isCustomer ? 'No Bookings Yet' : 'View Bookings' }}
          </h3>
          <p class="text-gray-600 mb-6 max-w-md mx-auto">
            {{ isCustomer 
              ? 'Get started by creating your first booking. Browse available accommodations and reserve your stay.'
              : 'View all customer bookings and manage reservations.' 
            }}
          </p>
          <RouterLink v-if="isCustomer" to="/bookings/create">
            <button class="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center justify-center text-lg font-medium">
              <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
              </svg>
              Create Your First Booking
            </button>
          </RouterLink>
        </div>
      </div>

      <!-- ✅ Bookings Table - Only show when we have data -->
      <div v-else-if="bookingStore.bookings.length > 0" class="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property Name</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Room Name</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-In</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Check-Out</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Price</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="booking in bookingStore.bookings" :key="booking.bookingId" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {{ booking.bookingId }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ booking.propertyName }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ booking.roomName }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                 {{ formatDateTime(booking.checkInDate) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                 {{ formatDateTime(booking.checkOutDate) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                 {{ formatCurrency(booking.totalPrice) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span :class="['inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium', bookingStore.getStatusColor(booking.status)]">
                    {{ bookingStore.getStatusDisplayName(booking.status) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div class="flex space-x-2">
                    <!-- Detail Button -->
                    <RouterLink :to="`/bookings/${booking.bookingId}`">
                      <button class="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                        Detail
                      </button>
                    </RouterLink>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/components/stores/auth.store'
import { useAccommodationBookingStore } from '@/components/stores/accommodationbooking/accommodationbooking.store'
import BookingFilters from '@/components/accommodationbooking/BookingFilters.vue'

// Store
const authStore = useAuthStore()
const bookingStore = useAccommodationBookingStore()

// State
const currentFilters = ref<{ status?: number; search?: string }>({})

// ✅ Check if user is customer
const isCustomer = computed(() => {
  console.log('🔍 Checking role:', authStore.user?.role)
  return authStore.isAuthenticated && authStore.user?.role === 'CUSTOMER'
})

// ✅ Computed properties for better state management
const isEmptyState = computed(() => {
  return !bookingStore.loading && 
         !bookingStore.error && 
         bookingStore.bookings.length === 0
})

const hasActiveFilters = computed(() => {
  return (currentFilters.value.search && currentFilters.value.search.trim() !== '') ||
         (currentFilters.value.status !== undefined && currentFilters.value.status !== null)
})

// Methods
const fetchBookings = async (filters?: { status?: number; search?: string }) => {
  try {
    console.log('🔍 Fetching bookings with filters:', filters)
    console.log('📋 Current filters state:', currentFilters.value)
    
    const result = await bookingStore.fetchAllBookings(filters)
    console.log('✅ Fetch completed, result length:', result?.length || 0)
    
    return result
  } catch (error) {
    console.error('❌ Failed to fetch bookings:', error)
  }
}

const handleFilterChange = async (filters: { status?: number; search?: string }) => {
  console.log('🔍 Filter changed in view:', filters)
  console.log('📋 Previous filters:', currentFilters.value)
  
  currentFilters.value = { ...filters }
  console.log('📋 Updated filters:', currentFilters.value)
  
  await fetchBookings(filters)
}

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount)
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

const handleClearFilters = async () => {
  console.log('🧹 Clearing all filters')
  console.log('📋 Previous filters:', currentFilters.value)
  
  currentFilters.value = {}
  console.log('📋 Cleared filters:', currentFilters.value)
  
  await fetchBookings()
}

// ✅ Add retry function for error state
const retryFetch = async () => {
  console.log('🔄 Retrying fetch with current filters:', currentFilters.value)
  await fetchBookings(currentFilters.value)
}

// Lifecycle
onMounted(async () => {
  console.log('🚀 AccommodationBookingView mounted')
  console.log('👤 User role:', authStore.user?.role)
  await fetchBookings()
})
</script>

<style scoped>
/* Additional custom styles if needed */
</style>