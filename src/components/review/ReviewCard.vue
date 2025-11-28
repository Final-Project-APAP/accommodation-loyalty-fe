<template>
  <RouterLink 
    :to="{ 
      name: 'ReviewDetails', 
      params: { reviewId: review.reviewId } 
    }" 
    class="block"
  >
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:scale-105">
      
      <!-- ✅ Card Header - Rating Badge -->
      <div class="relative bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
        <!-- Overall Rating Badge -->
        <div class="absolute top-3 right-3 bg-yellow-400 text-yellow-900 rounded-full w-16 h-16 flex items-center justify-center font-bold text-lg shadow-md flex-col">
          <span class="text-xl">{{ review.overallRating.toFixed(1) }}</span>
          <span class="text-xs">/5</span>
        </div>

        <!-- Property ID -->
        <h3 class="text-lg font-bold pr-20 mb-2">Property Review</h3>
        
        <!-- ✅ FIX: Use accommodationId properly -->
        <p class="text-blue-100 text-xs font-mono">
          Property: {{ review.accommodationId ? review.accommodationId.substring(0, 16) : 'N/A' }}
        </p>
        
        <!-- Date -->
        <p class="text-blue-100 text-xs mt-2 flex items-center gap-2">
          <i class="fas fa-calendar-alt"></i>
          {{ formatDate(review.createdDate) }}
        </p>
      </div>

      <!-- ✅ Card Body -->
      <div class="p-6 space-y-4">
        <!-- Rating Summary -->
        <div class="space-y-3">
          <!-- Cleanliness -->
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-600 flex items-center gap-2">
              <i class="fas fa-broom text-blue-600"></i>Cleanliness
            </span>
            <div class="flex items-center gap-2">
              <span class="text-sm font-bold text-gray-900">{{ review.cleanliness || 0 }}/5</span>
              <div class="flex gap-1">
                <i v-for="star in 5" :key="`clean-${star}`" 
                   :class="['fas fa-star text-xs', star <= (review.cleanliness || 0) ? 'text-yellow-400' : 'text-gray-300']"></i>
              </div>
            </div>
          </div>

          <!-- Facility -->
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-600 flex items-center gap-2">
              <i class="fas fa-home text-green-600"></i>Facility
            </span>
            <div class="flex items-center gap-2">
              <span class="text-sm font-bold text-gray-900">{{ review.facility || 0 }}/5</span>
              <div class="flex gap-1">
                <i v-for="star in 5" :key="`fac-${star}`" 
                   :class="['fas fa-star text-xs', star <= (review.facility || 0) ? 'text-yellow-400' : 'text-gray-300']"></i>
              </div>
            </div>
          </div>

          <!-- Service -->
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-600 flex items-center gap-2">
              <i class="fas fa-handshake text-purple-600"></i>Service
            </span>
            <div class="flex items-center gap-2">
              <span class="text-sm font-bold text-gray-900">{{ review.service || 0 }}/5</span>
              <div class="flex gap-1">
                <i v-for="star in 5" :key="`svc-${star}`" 
                   :class="['fas fa-star text-xs', star <= (review.service || 0) ? 'text-yellow-400' : 'text-gray-300']"></i>
              </div>
            </div>
          </div>

          <!-- Value -->
          <div class="flex items-center justify-between">
            <span class="text-sm font-medium text-gray-600 flex items-center gap-2">
              <i class="fas fa-coins text-orange-600"></i>Value
            </span>
            <div class="flex items-center gap-2">
              <span class="text-sm font-bold text-gray-900">{{ review.value || 0 }}/5</span>
              <div class="flex gap-1">
                <i v-for="star in 5" :key="`val-${star}`" 
                   :class="['fas fa-star text-xs', star <= (review.value || 0) ? 'text-yellow-400' : 'text-gray-300']"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Divider -->
        <div class="border-t border-gray-200 pt-4">
          <!-- ✅ FIX: Safe comment access with fallback -->
          <p class="text-sm text-gray-600 line-clamp-2">
            {{ review.comment || '(No comment provided)' }}
          </p>
        </div>

        <!-- Meta Info -->
        <div class="text-xs text-gray-500 space-y-1">
          <!-- ✅ FIX: Safe accommodationId access -->
          <p v-if="review.accommodationId">
            <i class="fas fa-building mr-1"></i>
            Property: {{ review.accommodationId.substring(0, 12) }}...
          </p>
          <!-- ✅ FIX: Safe reviewId display -->
          <p v-if="review.reviewId">
            <i class="fas fa-comment mr-1"></i>
            Review: {{ review.reviewId.substring(0, 12) }}...
          </p>
        </div>
      </div>

      <!-- ✅ Card Footer -->
      <div class="bg-gray-50 px-6 py-4 border-t border-gray-200">
        <div class="flex items-center justify-between">
          <span class="text-xs font-medium text-gray-600">
            <i class="fas fa-star text-yellow-400 mr-1"></i>
            {{ ratingText }}
          </span>
          <span class="text-blue-600 font-semibold text-sm flex items-center gap-1">
            View Details <i class="fas fa-arrow-right"></i>
          </span>
        </div>
      </div>
    </div>
  </RouterLink>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useReviewStore } from '@/components/stores/review/review.store'
import type { ReviewResponse } from '@/components/interfaces/review.interface'

// Props
interface Props {
  review: ReviewResponse
}

const props = defineProps<Props>()

// Store
const reviewStore = useReviewStore()

// Computed
const ratingText = computed(() => {
  return reviewStore.getRatingText(props.review.overallRating)
})

// Methods
const formatDate = (dateString: string): string => {
  try {
    if (!dateString) return 'Unknown date'
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date)
  } catch (error) {
    console.warn('Error formatting date:', dateString, error)
    return dateString
  }
}
</script>

<style scoped>
/* Line clamp for description */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Smooth hover animation */
@media (prefers-reduced-motion: no-preference) {
  .transform {
    transition: transform 0.3s ease, box-shadow 0.3s ease;
  }
}

/* Star sizing */
.text-xs {
  font-size: 0.75rem;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  div {
    transition: all 0.2s ease;
  }
}
</style>