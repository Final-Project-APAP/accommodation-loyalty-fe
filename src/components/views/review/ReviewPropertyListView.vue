<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Back Button -->
      <div class="mb-6">
        <router-link 
          :to="{ name: 'PropertyDetail', params: { id: propertyId } }"
          class="inline-flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <i class="fas fa-arrow-left"></i> Back to Property Details
        </router-link>
      </div>

      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Property Reviews</h1>
        <p class="text-gray-600 mt-2">All customer reviews for this property</p>
        <div class="mt-4 text-sm text-gray-600 font-mono bg-blue-50 p-3 rounded-lg inline-block">
          Property ID: {{ propertyId }}
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="isLoading" class="flex justify-center items-center py-20">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p class="text-gray-600">Loading property reviews...</p>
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
      <div v-else-if="reviewStore.hasReviews && !isLoading" class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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

        <!-- Rating Distribution -->
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <p class="text-sm font-medium text-gray-600 mb-4">Rating Distribution</p>
          <div class="space-y-2">
            <div v-for="rating in [5, 4, 3, 2, 1]" :key="rating" class="flex items-center gap-2">
              <span class="text-xs font-semibold text-gray-600 w-6">{{ rating }}★</span>
              <div class="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  class="bg-yellow-400 h-2 rounded-full transition-all"
                  :style="{ width: (getRatingCount(rating) / reviewStore.totalReviews) * 100 + '%' }"
                ></div>
              </div>
              <span class="text-xs text-gray-600 w-8">{{ getRatingCount(rating) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="!isLoading && !displayError && !reviewStore.hasReviews" class="text-center py-20">
        <i class="fas fa-inbox text-6xl text-gray-300 mb-6 block"></i>
        <h3 class="text-xl font-semibold text-gray-900 mb-2">No Reviews Yet</h3>
        <p class="text-gray-600 mb-6 max-w-md mx-auto">
          This property doesn't have any reviews yet. Guest reviews will appear here once they're submitted.
        </p>
        <router-link 
          :to="{ name: 'PropertyDetail', params: { id: propertyId } }"
          class="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <i class="fas fa-arrow-left"></i> Back to Property
        </router-link>
      </div>

      <!-- ✅ Then render all with v-for -->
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
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useReviewStore } from '@/components/stores/review/review.store'
import ReviewCard from '@/components/review/ReviewCard.vue'

const route = useRoute()
const reviewStore = useReviewStore()

// State
const displayError = ref<string | null>(null)

// Get propertyId from route params
const propertyId = computed(() => route.params.id as string)

// Computed
const isLoading = computed(() => reviewStore.isLoading)

// Rating distribution helper
const getRatingCount = (rating: number): number => {
  return reviewStore.reviews.filter(
    review => Math.floor(review.overallRating) === rating
  ).length
}

// Format date helper
const formatDate = (dateString: string): string => {
  try {
    if (!dateString) return 'Unknown'
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('id-ID', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  } catch {
    return dateString
  }
}

// Watch for data changes
watch(() => reviewStore.reviews, (newVal) => {
  console.log('📊 Reviews updated:', newVal)
  console.log('📊 Total count:', newVal.length)
}, { deep: true })

// Methods
const loadPropertyReviews = async () => {
  if (!propertyId.value) {
    displayError.value = 'Property ID not found'
    console.warn('⚠️ Property ID missing from URL')
    return
  }

  displayError.value = null

  try {
    console.log('🔄 Loading reviews for property:', propertyId.value)
    await reviewStore.getAllReviewsByPropertyId(propertyId.value)
    
    console.log('✅ Property reviews loaded successfully')
    console.log('📊 Total reviews:', reviewStore.totalReviews)
    console.log('📊 Reviews array:', reviewStore.reviews)
    console.log('⭐ Average rating:', reviewStore.averageRating.toFixed(1))
    
    // Log first review for debugging
    if (reviewStore.reviews.length > 0) {
      console.log('📝 First review:', reviewStore.reviews[0])
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to load reviews'
    displayError.value = errorMsg
    console.error('❌ Error loading reviews:', err)
  }
}

// Lifecycle
onMounted(async () => {
  console.log('🎯 ReviewPropertyListView mounted')
  console.log('🏢 Property ID:', propertyId.value)
  
  await loadPropertyReviews()
})
</script>

<style scoped>
/* Responsive table adjustments */
@media (max-width: 1024px) {
  table {
    font-size: 0.875rem;
  }
  
  .px-6 {
    padding-left: 1rem;
    padding-right: 1rem;
  }
}

@media (max-width: 640px) {
  /* Stack on mobile if needed */
  table {
    font-size: 0.75rem;
  }
}
</style>