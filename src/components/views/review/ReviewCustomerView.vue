<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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

      <!-- Customer Info Display -->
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

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <ReviewCard
          v-for="(review, idx) in reviewStore.reviews"
          :key="`review-${review.reviewId}-${idx}`"
          :review="review"
        />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/components/stores/auth.store'
import { useReviewStore } from '@/components/stores/review/review.store'
import ReviewCard from '@/components/review/ReviewCard.vue'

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

/* Responsive grid */
@media (max-width: 1024px) {
  .lg\:grid-cols-3 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .md\:grid-cols-2 {
    grid-template-columns: 1fr;
  }
}
</style>