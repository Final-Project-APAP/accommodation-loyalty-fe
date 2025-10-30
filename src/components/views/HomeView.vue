<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { mainService, type DashboardStats } from '@/components/services/main.service'

// Reactive data
const stats = ref<DashboardStats>({
  totalBookings: 0,
  totalProperties: 0
})
const loading = ref(true)
const error = ref<string | null>(null)

// Fetch dashboard data
const fetchDashboardData = async () => {
  try {
    loading.value = true
    error.value = null
    stats.value = await mainService.getDashboardStats()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load data'
    console.error('Dashboard error:', err)
  } finally {
    loading.value = false
  }
}

// Load data on component mount
onMounted(() => {
  fetchDashboardData()
})
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-4">
          <div class="flex items-center space-x-4">
            <h1 class="text-2xl font-bold text-gray-900">TravelAPAP</h1>
          </div>
          <nav class="flex space-x-6">
            <RouterLink to="/property" 
              class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
              Properties
            </RouterLink>
            <RouterLink to="/bookings" 
              class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
              Bookings
            </RouterLink>
            <span class="text-sm font-medium text-blue-600">Statistics</span>
          </nav>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <!-- Welcome Section -->
      <div class="text-center mb-12">
        <h1 class="text-4xl font-bold text-gray-900 mb-4">
          Welcome to <span class="text-blue-600">Accommodation App</span>
        </h1>
        <p class="text-lg text-gray-600 max-w-2xl mx-auto">
          Let's stay with us! Discover, book, and manage your perfect stay effortlessly.
        </p>
      </div>

      <!-- Platform Statistics Card -->
      <div class="bg-white rounded-2xl shadow-xl p-8 mb-8">
        <h2 class="text-2xl font-bold text-gray-900 text-center mb-8">Platform Statistics</h2>
        
        <!-- Loading State -->
        <div v-if="loading" class="flex justify-center items-center py-12">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span class="ml-3 text-gray-600">Loading statistics...</span>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="text-center py-12">
          <div class="text-red-600 mb-4">
            <svg class="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.96-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
            </svg>
            <p class="text-sm">{{ error }}</p>
          </div>
          <button @click="fetchDashboardData" 
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
            Try Again
          </button>
        </div>

        <!-- Statistics Content -->
        <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <!-- Total Properties -->
          <div class="text-center">
            <div class="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
              <svg class="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
              </svg>
            </div>
            <div class="text-3xl font-bold text-gray-900 mb-2">{{ stats.totalProperties }}</div>
            <div class="text-sm text-gray-600">All registered properties</div>
          </div>

          <!-- Total Bookings -->
          <div class="text-center">
            <div class="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
              <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3a1 1 0 011-1h6a1 1 0 011 1v4m-6 0h6m-6 0V7a1 1 0 00-1 1v9a2 2 0 002 2h4a2 2 0 002-2V8a1 1 0 00-1-1V7"></path>
              </svg>
            </div>
            <div class="text-3xl font-bold text-gray-900 mb-2">{{ stats.totalBookings }}</div>
            <div class="text-sm text-gray-600">All recorded bookings</div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center">
        <RouterLink to="/property">
          <button class="w-full sm:w-auto px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transform hover:scale-105 transition-all duration-200 shadow-lg">
            See Properties
          </button>
        </RouterLink>
        <RouterLink to="/bookings">
          <button class="w-full sm:w-auto px-8 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transform hover:scale-105 transition-all duration-200 shadow-lg">
            See Bookings
          </button>
        </RouterLink>
      </div>

      <!-- Quick Stats (Optional) -->
      <div class="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div class="bg-white/70 backdrop-blur-sm rounded-xl p-6 text-center">
          <div class="text-2xl font-bold text-blue-600 mb-2">Easy Booking</div>
          <p class="text-sm text-gray-600">Simple and fast reservation process</p>
        </div>
        <div class="bg-white/70 backdrop-blur-sm rounded-xl p-6 text-center">
          <div class="text-2xl font-bold text-green-600 mb-2">24/7 Support</div>
          <p class="text-sm text-gray-600">Round-the-clock customer assistance</p>
        </div>
        <div class="bg-white/70 backdrop-blur-sm rounded-xl p-6 text-center">
          <div class="text-2xl font-bold text-purple-600 mb-2">Best Prices</div>
          <p class="text-sm text-gray-600">Competitive rates for all properties</p>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* Additional custom styles if needed */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>