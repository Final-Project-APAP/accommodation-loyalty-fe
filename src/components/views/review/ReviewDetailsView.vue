<!-- filepath: c:\Users\rsula\Documents\Kuliah\APAP\tugas-indonesian-2306222771-fe\src\components\views\review\ReviewDetailsView.vue -->

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="isLoading" class="flex justify-center items-center py-20">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p class="text-lg text-gray-600">Loading review details...</p>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="displayError && !isLoading" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-start gap-4">
          <i class="fas fa-exclamation-circle text-red-600 text-xl mt-1"></i>
          <div class="flex-1">
            <h3 class="text-red-900 font-semibold">Error Loading Review</h3>
            <p class="text-red-700 text-sm mt-1">{{ displayError }}</p>
          </div>
          <button 
            @click="displayError = null"
            class="text-red-600 hover:text-red-700"
          >
            <i class="fas fa-times text-lg"></i>
          </button>
        </div>
      </div>

      <!-- Review Details -->
      <div v-else-if="reviewStore.currentReview && !isLoading" class="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <!-- ✅ Header Section -->
        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-8">
          <div class="flex-1">
            <h1 class="text-3xl font-bold text-blue-600 mb-2">
              Property Review
            </h1>
            <p class="text-gray-600 text-lg">Review ID: {{ reviewStore.currentReview.reviewId.substring(0, 16) }}...</p>
          </div>

          <!-- ✅ Action Buttons -->
          <div class="mt-4 lg:mt-0 lg:ml-6">
            <button
              @click="handleBack"
              class="w-full px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <i class="fas fa-arrow-left"></i> Back
            </button>
          </div>
        </div>

        <!-- ✅ Overall Rating Badge -->
        <div class="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-6 mb-8">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-gray-600 text-sm mb-2">
                <i class="fas fa-star text-blue-600 mr-2"></i>Overall Rating
              </p>
              <p class="text-4xl font-bold text-blue-600">{{ reviewStore.currentReview.overallRating.toFixed(1) }}/5</p>
              <p class="text-gray-600 text-sm mt-1">{{ ratingText }}</p>
            </div>
            <div class="text-blue-200 opacity-50">
              <i class="fas fa-star text-6xl"></i>
            </div>
          </div>
        </div>

        <!-- ✅ Details Grid - 2 columns layout -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-6 mb-8">
          <!-- Review ID -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-2">Review ID</p>
            <p class="text-gray-900 font-mono text-sm break-all">{{ reviewStore.currentReview.reviewId }}</p>
          </div>

          <!-- Accommodation ID -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-2">Accommodation ID</p>
            <p class="text-gray-900 font-mono text-sm break-all">{{ reviewStore.currentReview.accommodationId }}</p>
          </div>

          <!-- Customer ID -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-2">Customer ID</p>
            <p class="text-gray-900 font-mono text-sm break-all">{{ reviewStore.currentReview.customerId }}</p>
          </div>

          <!-- Property ID -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-2">Property ID</p>
            <p class="text-gray-900 font-mono text-sm break-all">{{ reviewStore.currentReview.propertyId }}</p>
          </div>

          <!-- Date -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-2">
              <i class="fas fa-calendar-alt mr-1"></i>Created Date
            </p>
            <p class="text-gray-900">{{ formatDate(reviewStore.currentReview.createdDate) }}</p>
          </div>

          <!-- Rating Count -->
          <div>
            <p class="text-sm font-medium text-blue-600 mb-2">
              <i class="fas fa-check-circle mr-1"></i>Rating Status
            </p>
            <p class="text-gray-900">{{ ratingText }}</p>
          </div>
        </div>

        <!-- ✅ Detailed Ratings Section - Grid 2x2 -->
        <div class="mb-8">
          <h2 class="text-2xl font-bold text-gray-900 mb-6">
            <i class="fas fa-chart-bar mr-2"></i>Rating Breakdown
          </h2>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Cleanliness -->
            <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
              <div class="flex items-center justify-between mb-3">
                <h4 class="font-semibold text-gray-900 flex items-center gap-2">
                  <i class="fas fa-broom text-blue-600"></i>Cleanliness
                </h4>
                <span class="bg-blue-200 text-blue-900 px-3 py-1 rounded-full text-sm font-bold">
                  {{ reviewStore.currentReview.cleanliness }}/5
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3 mb-3">
                <div 
                  class="bg-blue-600 h-3 rounded-full transition-all"
                  :style="{ width: (reviewStore.currentReview.cleanliness / 5) * 100 + '%' }"
                ></div>
              </div>
              <div class="flex gap-1">
                <i v-for="star in 5" :key="`clean-${star}`" 
                   :class="['fas fa-star text-sm', star <= reviewStore.currentReview.cleanliness ? 'text-yellow-400' : 'text-gray-300']"></i>
              </div>
            </div>

            <!-- Facility -->
            <div class="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
              <div class="flex items-center justify-between mb-3">
                <h4 class="font-semibold text-gray-900 flex items-center gap-2">
                  <i class="fas fa-home text-green-600"></i>Facility
                </h4>
                <span class="bg-green-200 text-green-900 px-3 py-1 rounded-full text-sm font-bold">
                  {{ reviewStore.currentReview.facility }}/5
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3 mb-3">
                <div 
                  class="bg-green-600 h-3 rounded-full transition-all"
                  :style="{ width: (reviewStore.currentReview.facility / 5) * 100 + '%' }"
                ></div>
              </div>
              <div class="flex gap-1">
                <i v-for="star in 5" :key="`fac-${star}`" 
                   :class="['fas fa-star text-sm', star <= reviewStore.currentReview.facility ? 'text-yellow-400' : 'text-gray-300']"></i>
              </div>
            </div>

            <!-- Service -->
            <div class="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border border-purple-200">
              <div class="flex items-center justify-between mb-3">
                <h4 class="font-semibold text-gray-900 flex items-center gap-2">
                  <i class="fas fa-handshake text-purple-600"></i>Service
                </h4>
                <span class="bg-purple-200 text-purple-900 px-3 py-1 rounded-full text-sm font-bold">
                  {{ reviewStore.currentReview.service }}/5
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3 mb-3">
                <div 
                  class="bg-purple-600 h-3 rounded-full transition-all"
                  :style="{ width: (reviewStore.currentReview.service / 5) * 100 + '%' }"
                ></div>
              </div>
              <div class="flex gap-1">
                <i v-for="star in 5" :key="`svc-${star}`" 
                   :class="['fas fa-star text-sm', star <= reviewStore.currentReview.service ? 'text-yellow-400' : 'text-gray-300']"></i>
              </div>
            </div>

            <!-- Value -->
            <div class="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6 border border-orange-200">
              <div class="flex items-center justify-between mb-3">
                <h4 class="font-semibold text-gray-900 flex items-center gap-2">
                  <i class="fas fa-coins text-orange-600"></i>Value
                </h4>
                <span class="bg-orange-200 text-orange-900 px-3 py-1 rounded-full text-sm font-bold">
                  {{ reviewStore.currentReview.value }}/5
                </span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-3 mb-3">
                <div 
                  class="bg-orange-600 h-3 rounded-full transition-all"
                  :style="{ width: (reviewStore.currentReview.value / 5) * 100 + '%' }"
                ></div>
              </div>
              <div class="flex gap-1">
                <i v-for="star in 5" :key="`val-${star}`" 
                   :class="['fas fa-star text-sm', star <= reviewStore.currentReview.value ? 'text-yellow-400' : 'text-gray-300']"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- ✅ Comment Section -->
        <div class="mb-8">
          <h2 class="text-2xl font-bold text-gray-900 mb-4">
            <i class="fas fa-comment mr-2"></i>Customer Comment
          </h2>
          <div class="bg-blue-50 border-l-4 border-blue-600 p-6 rounded-lg">
            <p class="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {{ reviewStore.currentReview.comment || '(No comment provided)' }}
            </p>
          </div>
        </div>

        <!-- ✅ View Property Details Button -->
        <div v-if="reviewStore.currentReview.propertyId" class="bg-white rounded-lg border border-gray-200 p-6 mb-8">
          <h2 class="text-xl font-bold text-gray-900 mb-4">
            <i class="fas fa-building mr-2"></i>Property Information
          </h2>
          <p class="text-gray-600 mb-4">
            Property ID: <span class="font-mono font-semibold">{{ reviewStore.currentReview.propertyId }}</span>
          </p>
          <router-link 
            :to="{ name: 'PropertyDetail', params: { id: reviewStore.currentReview.propertyId } }"
            class="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            <i class="fas fa-external-link-alt"></i>
            View Property Details
          </router-link>
        </div>

        <!-- ✅ Back Button -->
        <div class="pt-6 border-t border-gray-200">
          <button 
            @click="handleBack"
            class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors inline-flex items-center gap-2"
          >
            <i class="fas fa-arrow-left"></i> Back
          </button>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useReviewStore } from '@/components/stores/review/review.store'

const router = useRouter()
const route = useRoute()
const reviewStore = useReviewStore()

// ✅ State
const localError = ref<string | null>(null)

// ✅ Computed
const isLoading = computed(() => reviewStore.isLoading)

const ratingColor = computed(() => {
  if (!reviewStore.currentReview) return '#3b82f6'
  return reviewStore.getRatingColor(reviewStore.currentReview.overallRating)
})

const ratingText = computed(() => {
  if (!reviewStore.currentReview) return 'N/A'
  return reviewStore.getRatingText(reviewStore.currentReview.overallRating)
})

const displayError = computed(() => {
  return localError.value || reviewStore.error
})

// ✅ Methods
const formatDate = (dateString: string): string => {
  try {
    if (!dateString) return 'Unknown date'
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  } catch {
    return dateString
  }
}

const handleBack = () => {
  router.back()
}

// ✅ Lifecycle
onMounted(async () => {
  const reviewId = route.params.reviewId as string

  if (!reviewId) {
    localError.value = 'Review ID not found'
    console.error('❌ Review ID missing from route params')
    return
  }

  try {
    console.log('🔍 Loading review with ID:', reviewId)
    await reviewStore.getReviewById(reviewId)
    
    if (!reviewStore.currentReview) {
      localError.value = 'Review not found'
      console.error('❌ Review data is null')
    } else {
      console.log('✅ Review loaded:', reviewStore.currentReview)
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to load review'
    localError.value = errorMsg
    console.error('❌ Error loading review:', err)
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

/* Responsive adjustments */
@media (max-width: 768px) {
  .grid {
    grid-template-columns: 1fr !important;
  }
  
  h1 {
    font-size: 1.875rem !important;
  }

  h2 {
    font-size: 1.5rem !important;
  }
}
</style>