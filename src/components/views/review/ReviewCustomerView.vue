<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Back Button -->
      <div class="mb-6">
        <router-link 
          to="/bookings"
          class="inline-flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <i class="fas fa-arrow-left"></i> Back to Bookings
        </router-link>
      </div>

      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">My Reviews</h1>
        <p class="text-gray-600 mt-2">View all your accommodation reviews</p>
      </div>

      <!-- ✅ Customer Info Display (Auto-filled from Auth) -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
            <i class="fas fa-user-circle text-blue-600 text-xl"></i>
          </div>
          <div>
            <p class="text-sm text-gray-600">Logged in as</p>
            <p class="text-lg font-semibold text-gray-900">{{ customerName || 'Loading...' }}</p>
            <p class="text-sm text-gray-500 font-mono">ID: {{ customerId || 'Loading...' }}</p>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex justify-center items-center py-20">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p class="text-gray-600">Loading your reviews...</p>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="displayError && !isLoading" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-start gap-4">
          <i class="fas fa-exclamation-circle text-red-600 text-xl mt-1"></i>
          <div class="flex-1">
            <h3 class="text-red-900 font-semibold">Error Loading Reviews</h3>
            <p class="text-red-700 text-sm mt-1">{{ displayError }}</p>
          </div>
          <button 
            @click="displayError = null"
            class="text-red-600 hover:text-red-700"
          >
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>

      <!-- Statistics Section -->
      <div v-else-if="reviewStore.hasReviews && !isLoading" class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <!-- Total Reviews -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Total Reviews</p>
              <p class="text-3xl font-bold text-gray-900">{{ reviewStore.totalReviews }}</p>
            </div>
            <div class="p-3 bg-blue-100 rounded-full">
              <i class="fas fa-star text-blue-600 text-xl"></i>
            </div>
          </div>
        </div>

        <!-- Average Rating -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm font-medium text-gray-600">Average Rating</p>
              <div class="flex items-center gap-3 mt-2">
                <span class="text-3xl font-bold text-gray-900">{{ reviewStore.averageRating.toFixed(1) }}</span>
                <span class="px-3 py-1 rounded-full text-sm font-semibold text-white" 
                      :style="{ backgroundColor: reviewStore.getRatingColor(reviewStore.averageRating) }">
                  {{ reviewStore.getRatingText(reviewStore.averageRating) }}
                </span>
              </div>
            </div>
            <div class="p-3 bg-yellow-100 rounded-full">
              <i class="fas fa-chart-line text-yellow-600 text-xl"></i>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="!isLoading && !displayError && !reviewStore.hasReviews" class="text-center py-20">
        <i class="fas fa-inbox text-6xl text-gray-300 mb-6 block"></i>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">No Reviews Yet</h3>
        <p class="text-gray-600 mb-6 max-w-md mx-auto">
          You haven't written any reviews yet. Complete a booking and share your experience!
        </p>
        <router-link to="/bookings" class="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <i class="fas fa-arrow-left"></i> View My Bookings
        </router-link>
      </div>

      <!-- Reviews List - Vertical Cards -->
      <div v-else-if="reviewStore.hasReviews && !isLoading" class="space-y-4">
        <!-- Header -->
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-bold text-gray-900">
            Your Reviews ({{ reviewStore.totalReviews }})
          </h2>
          <div class="flex gap-2">
            <button
              @click="sortBy = 'recent'"
              :class="['px-4 py-2 rounded-lg font-medium transition-colors', 
                sortBy === 'recent' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300']"
            >
              <i class="fas fa-arrow-down mr-2"></i>Recent
            </button>
            <button
              @click="sortBy = 'rating'"
              :class="['px-4 py-2 rounded-lg font-medium transition-colors', 
                sortBy === 'rating' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300']"
            >
              <i class="fas fa-star mr-2"></i>Highest Rated
            </button>
          </div>
        </div>

        <!-- Review Cards - Vertical Stack -->
        <div class="space-y-4">
          <router-link
            v-for="review in sortedReviews"
            :key="review.reviewId"
            :to="{ name: 'ReviewDetails', params: { reviewId: review.reviewId } }"
            class="block"
          >
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              <!-- Card Header -->
              <div class="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6">
                <div class="flex items-center justify-between">
                  <div>
                    <h3 class="text-lg font-bold mb-1">Property: {{ review.propertyId }}</h3>
                    <p class="text-blue-100 text-sm">
                      <i class="fas fa-calendar-alt mr-2"></i>
                      {{ reviewStore.formatDate(review.createdDate) }}
                    </p>
                  </div>
                  <div class="text-right">
                    <div class="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
                         :style="{ backgroundColor: 'rgba(255,255,255,0.2)' }">
                      {{ review.overallRating.toFixed(1) }}
                    </div>
                    <p class="text-blue-100 text-xs mt-1">{{ reviewStore.getRatingText(review.overallRating) }}</p>
                  </div>
                </div>
              </div>

              <!-- Card Body -->
              <div class="p-6 space-y-4">
                <!-- Rating Breakdown -->
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <!-- Cleanliness -->
                  <div class="bg-blue-50 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-2">
                      <span class="text-sm font-semibold text-gray-900 flex items-center gap-2">
                        <i class="fas fa-broom text-blue-600"></i> Cleanliness
                      </span>
                    </div>
                    <p class="text-lg font-bold text-blue-600">{{ review.cleanliness }}<span class="text-sm text-gray-500">/5</span></p>
                    <div class="flex gap-1 mt-2">
                      <i v-for="star in 5" :key="`clean-${star}`" :class="['fas fa-star text-xs', star <= review.cleanliness ? 'text-yellow-400' : 'text-gray-300']"></i>
                    </div>
                  </div>

                  <!-- Facility -->
                  <div class="bg-green-50 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-2">
                      <span class="text-sm font-semibold text-gray-900 flex items-center gap-2">
                        <i class="fas fa-home text-green-600"></i> Facility
                      </span>
                    </div>
                    <p class="text-lg font-bold text-green-600">{{ review.facility }}<span class="text-sm text-gray-500">/5</span></p>
                    <div class="flex gap-1 mt-2">
                      <i v-for="star in 5" :key="`fac-${star}`" :class="['fas fa-star text-xs', star <= review.facility ? 'text-yellow-400' : 'text-gray-300']"></i>
                    </div>
                  </div>

                  <!-- Service -->
                  <div class="bg-purple-50 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-2">
                      <span class="text-sm font-semibold text-gray-900 flex items-center gap-2">
                        <i class="fas fa-handshake text-purple-600"></i> Service
                      </span>
                    </div>
                    <p class="text-lg font-bold text-purple-600">{{ review.service }}<span class="text-sm text-gray-500">/5</span></p>
                    <div class="flex gap-1 mt-2">
                      <i v-for="star in 5" :key="`svc-${star}`" :class="['fas fa-star text-xs', star <= review.service ? 'text-yellow-400' : 'text-gray-300']"></i>
                    </div>
                  </div>

                  <!-- Value -->
                  <div class="bg-orange-50 rounded-lg p-4">
                    <div class="flex items-center justify-between mb-2">
                      <span class="text-sm font-semibold text-gray-900 flex items-center gap-2">
                        <i class="fas fa-coins text-orange-600"></i> Value
                      </span>
                    </div>
                    <p class="text-lg font-bold text-orange-600">{{ review.value }}<span class="text-sm text-gray-500">/5</span></p>
                    <div class="flex gap-1 mt-2">
                      <i v-for="star in 5" :key="`val-${star}`" :class="['fas fa-star text-xs', star <= review.value ? 'text-yellow-400' : 'text-gray-300']"></i>
                    </div>
                  </div>
                </div>

                <!-- Comment Preview -->
                <div class="bg-gray-50 rounded-lg p-4 border-l-4 border-blue-600">
                  <p class="text-sm text-gray-700 line-clamp-2">{{ review.comment }}</p>
                </div>

                <!-- Meta Info -->
                <div class="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-200">
                  <span>
                    <i class="fas fa-ticket-alt mr-1"></i>
                    Booking: {{ review.bookingId.substring(0, 12) }}...
                  </span>
                  <span class="text-blue-600 font-semibold">
                    View Details <i class="fas fa-arrow-right ml-1"></i>
                  </span>
                </div>
              </div>
            </div>
          </router-link>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/components/stores/auth.store'
import { useReviewStore } from '@/components/stores/review/review.store'

const router = useRouter()
const authStore = useAuthStore()
const reviewStore = useReviewStore()

// State
const displayError = ref<string | null>(null)
const sortBy = ref<'recent' | 'rating'>('recent')

// ✅ Auto-fill customer info from auth store
const customerId = computed(() => authStore.user?.id || '')
const customerName = computed(() => authStore.user?.name || authStore.user?.email || '')

// Computed
const isLoading = computed(() => reviewStore.isLoading)

const sortedReviews = computed(() => {
  const reviews = [...reviewStore.reviews]

  if (sortBy.value === 'recent') {
    // Sort by date (newest first)
    return reviews.sort((a, b) => {
      return new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
    })
  } else if (sortBy.value === 'rating') {
    // Sort by rating (highest first)
    return reviews.sort((a, b) => b.overallRating - a.overallRating)
  }

  return reviews
})

// Methods
const loadReviews = async () => {
  if (!customerId.value) {
    displayError.value = 'Please log in to view your reviews'
    console.warn('⚠️ User not authenticated')
    return
  }

  displayError.value = null

  try {
    console.log('🔄 Loading reviews for customer:', customerId.value)
    await reviewStore.getAllReviewsByCustomerId(customerId.value)
    console.log('✅ Reviews loaded successfully')
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to load reviews'
    displayError.value = errorMsg
    console.error('❌ Error loading reviews:', err)
  }
}

// Lifecycle
onMounted(async () => {
  console.log('🎯 ReviewCustomerView mounted')
  console.log('👤 Auth user:', authStore.user)

  if (!authStore.isAuthenticated) {
    displayError.value = 'Please log in to view your reviews'
    console.warn('⚠️ User not authenticated, redirecting...')
    setTimeout(() => {
      router.push('/login')
    }, 2000)
    return
  }

  // ✅ Auto-load reviews for logged-in user
  await loadReviews()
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

/* Responsive line clamp */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media (max-width: 768px) {
  .grid-cols-2 {
    grid-template-columns: 1fr;
  }

  .md\:grid-cols-4 {
    grid-template-columns: 2fr 2fr;
  }
}
</style>