<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Back Button -->
      <div class="mb-6">
        <router-link 
          to="/reviews/customer"
          class="inline-flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <i class="fas fa-arrow-left"></i> Back to My Reviews
        </router-link>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex justify-center items-center py-20">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p class="text-gray-600">Loading review details...</p>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="displayError && !isLoading" class="bg-red-50 border border-red-200 rounded-lg p-6">
        <div class="flex items-start gap-4">
          <i class="fas fa-exclamation-circle text-red-600 text-xl mt-1"></i>
          <div class="flex-1">
            <h3 class="text-red-900 font-semibold">Error Loading Review</h3>
            <p class="text-red-700 text-sm mt-1">{{ displayError }}</p>
          </div>
        </div>
      </div>

      <!-- Review Details Card -->
      <div v-else-if="reviewStore.currentReview && !isLoading" class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <!-- Header Section with Overall Rating -->
        <div class="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-8">
          <div class="flex items-center gap-6 mb-6">
            <div 
              class="w-24 h-24 rounded-full flex items-center justify-center text-4xl font-bold"
              :style="{ backgroundColor: 'rgba(255,255,255,0.2)' }"
            >
              {{ reviewStore.currentReview.overallRating.toFixed(1) }}
            </div>
            <div>
              <h1 class="text-3xl font-bold mb-2">{{ ratingText }} Review</h1>
              <p class="text-blue-100 flex items-center gap-2">
                <i class="fas fa-calendar-alt"></i>
                {{ reviewStore.formatDate(reviewStore.currentReview.createdDate) }}
              </p>
            </div>
          </div>
        </div>

        <!-- Info Grid -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 p-8 border-b border-gray-200">
          <div class="bg-gray-50 rounded-lg p-4">
            <p class="text-xs text-gray-600 font-semibold uppercase mb-2">Booking ID</p>
            <p class="text-sm font-mono text-gray-900 break-all">{{ reviewStore.currentReview.bookingId }}</p>
          </div>
          <div class="bg-gray-50 rounded-lg p-4">
            <p class="text-xs text-gray-600 font-semibold uppercase mb-2">Customer ID</p>
            <p class="text-sm font-mono text-gray-900 break-all">{{ reviewStore.currentReview.customerId }}</p>
          </div>
          <div class="bg-gray-50 rounded-lg p-4">
            <p class="text-xs text-gray-600 font-semibold uppercase mb-2">Property ID</p>
            <p class="text-sm font-mono text-gray-900 break-all">{{ reviewStore.currentReview.propertyId }}</p>
          </div>
        </div>

        <!-- Detailed Ratings Section -->
        <div class="p-8 border-b border-gray-200">
          <h2 class="text-xl font-bold text-gray-900 mb-6">Rating Breakdown</h2>
          
          <div class="space-y-6">
            <!-- Cleanliness -->
            <div>
              <div class="flex justify-between items-center mb-2">
                <h4 class="font-semibold text-gray-900 flex items-center gap-2">
                  <i class="fas fa-broom text-blue-600"></i> Cleanliness
                </h4>
                <span class="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold">
                  {{ reviewStore.currentReview.cleanliness }}/5
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div 
                  class="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  :style="{ width: (reviewStore.currentReview.cleanliness / 5) * 100 + '%' }"
                ></div>
              </div>
              <div class="flex gap-1 mt-2">
                <i v-for="star in 5" :key="`clean-${star}`" :class="['fas fa-star', star <= reviewStore.currentReview.cleanliness ? 'text-yellow-400' : 'text-gray-300']"></i>
              </div>
            </div>

            <!-- Facility -->
            <div>
              <div class="flex justify-between items-center mb-2">
                <h4 class="font-semibold text-gray-900 flex items-center gap-2">
                  <i class="fas fa-home text-green-600"></i> Facility
                </h4>
                <span class="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                  {{ reviewStore.currentReview.facility }}/5
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div 
                  class="bg-green-600 h-2 rounded-full transition-all duration-300"
                  :style="{ width: (reviewStore.currentReview.facility / 5) * 100 + '%' }"
                ></div>
              </div>
              <div class="flex gap-1 mt-2">
                <i v-for="star in 5" :key="`fac-${star}`" :class="['fas fa-star', star <= reviewStore.currentReview.facility ? 'text-yellow-400' : 'text-gray-300']"></i>
              </div>
            </div>

            <!-- Service -->
            <div>
              <div class="flex justify-between items-center mb-2">
                <h4 class="font-semibold text-gray-900 flex items-center gap-2">
                  <i class="fas fa-handshake text-purple-600"></i> Service
                </h4>
                <span class="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-semibold">
                  {{ reviewStore.currentReview.service }}/5
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div 
                  class="bg-purple-600 h-2 rounded-full transition-all duration-300"
                  :style="{ width: (reviewStore.currentReview.service / 5) * 100 + '%' }"
                ></div>
              </div>
              <div class="flex gap-1 mt-2">
                <i v-for="star in 5" :key="`svc-${star}`" :class="['fas fa-star', star <= reviewStore.currentReview.service ? 'text-yellow-400' : 'text-gray-300']"></i>
              </div>
            </div>

            <!-- Value -->
            <div>
              <div class="flex justify-between items-center mb-2">
                <h4 class="font-semibold text-gray-900 flex items-center gap-2">
                  <i class="fas fa-coins text-orange-600"></i> Value
                </h4>
                <span class="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold">
                  {{ reviewStore.currentReview.value }}/5
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div 
                  class="bg-orange-600 h-2 rounded-full transition-all duration-300"
                  :style="{ width: (reviewStore.currentReview.value / 5) * 100 + '%' }"
                ></div>
              </div>
              <div class="flex gap-1 mt-2">
                <i v-for="star in 5" :key="`val-${star}`" :class="['fas fa-star', star <= reviewStore.currentReview.value ? 'text-yellow-400' : 'text-gray-300']"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Comment Section -->
        <div class="p-8 border-b border-gray-200">
          <h2 class="text-xl font-bold text-gray-900 mb-4">Customer Comment</h2>
          <div class="bg-blue-50 border-l-4 border-blue-600 p-6 rounded">
            <p class="text-gray-700 leading-relaxed whitespace-pre-wrap">{{ reviewStore.currentReview.comment }}</p>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="p-8 flex gap-4">
          <router-link 
            to="/reviews/customer"
            class="flex-1 px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium inline-flex items-center justify-center gap-2"
          >
            <i class="fas fa-arrow-left"></i> Back to My Reviews
          </router-link>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useReviewStore } from '@/components/stores/review/review.store'

const route = useRoute()
const reviewStore = useReviewStore()

const isLoading = computed(() => reviewStore.isLoading)
const error = computed(() => reviewStore.error)
const localError = ref<string | null>(null)

const displayError = computed(() => {
  return localError.value || error.value
})

const ratingColor = computed(() => {
  if (!reviewStore.currentReview) return '#ccc'
  return reviewStore.getRatingColor(reviewStore.currentReview.overallRating)
})

const ratingText = computed(() => {
  if (!reviewStore.currentReview) return 'N/A'
  return reviewStore.getRatingText(reviewStore.currentReview.overallRating)
})

onMounted(async () => {
  const reviewId = route.params.reviewId as string

  if (!reviewId) {
    localError.value = 'Review ID not found'
    return
  }

  try {
    await reviewStore.getReviewById(reviewId)
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to load review'
    localError.value = errorMsg
    console.error('❌ Error loading review:', err)
  }
})
</script>

<style scoped>
body {
  background-color: #f9fafb;
}
</style>