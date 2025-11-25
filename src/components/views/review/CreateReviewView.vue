<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="mb-8">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">Share Your Experience</h1>
            <p class="text-gray-600 mt-2">Help other guests by sharing your honest review</p>
          </div>
          <router-link 
            to="/bookings" 
            class="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors inline-flex items-center gap-2"
          >
            <i class="fas fa-arrow-left"></i> Back to Bookings
          </router-link>
        </div>
      </div>

      <!-- Booking Info Card -->
      <div v-if="bookingId" class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
            <i class="fas fa-check-circle text-green-600 text-xl"></i>
          </div>
          <div>
            <p class="text-sm text-gray-600">Booking ID</p>
            <p class="text-lg font-semibold text-gray-900 font-mono">{{ bookingId }}</p>
          </div>
        </div>
      </div>

      <!-- Error State -->
      <div v-if="formError" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-start gap-4">
          <i class="fas fa-exclamation-circle text-red-600 text-xl mt-1"></i>
          <div class="flex-1">
            <h3 class="text-red-900 font-semibold">Error</h3>
            <p class="text-red-700 text-sm mt-1">{{ formError }}</p>
          </div>
          <button 
            @click="formError = null"
            class="text-red-600 hover:text-red-700"
          >
            <i class="fas fa-times"></i>
          </button>
        </div>
      </div>

      <!-- Success State -->
      <div v-if="showSuccess" class="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
        <div class="flex items-start gap-4">
          <i class="fas fa-check-circle text-green-600 text-xl mt-1"></i>
          <div class="flex-1">
            <h3 class="text-green-900 font-semibold">Review Submitted!</h3>
            <p class="text-green-700 text-sm mt-1">Thank you for your review. Redirecting...</p>
          </div>
        </div>
      </div>

      <!-- Review Form Card -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <!-- Form Header -->
        <div class="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-8">
          <h2 class="text-2xl font-bold mb-2">Rate Your Stay</h2>
          <p class="text-amber-100">Please share your honest feedback about your accommodation</p>
        </div>

        <!-- Form Body -->
        <div class="p-8">
          <form @submit.prevent="handleSubmit" class="space-y-8">
            <!-- Overall Rating Section -->
            <div class="border-b border-gray-200 pb-8">
              <h3 class="text-lg font-bold text-gray-900 mb-6">Overall Rating</h3>
              
              <div class="flex items-center gap-4">
                <label class="text-gray-700 font-medium">How was your overall experience?</label>
                <div class="flex gap-2">
                  <button
                    v-for="star in 5"
                    :key="`overall-${star}`"
                    type="button"
                    @click="formData.overallRating = star"
                    class="text-3xl transition-all duration-200 hover:scale-125"
                    :class="star <= formData.overallRating ? 'text-yellow-400' : 'text-gray-300'"
                  >
                    <i class="fas fa-star"></i>
                  </button>
                </div>
                <span v-if="formData.overallRating > 0" class="ml-4 text-lg font-semibold text-gray-900">
                  {{ formData.overallRating }}/5 - {{ getRatingText(formData.overallRating) }}
                </span>
              </div>

              <p v-if="errors.overallRating" class="text-red-600 text-sm mt-2">
                <i class="fas fa-exclamation-circle mr-2"></i>{{ errors.overallRating }}
              </p>
            </div>

            <!-- Detailed Ratings Section -->
            <div class="border-b border-gray-200 pb-8">
              <h3 class="text-lg font-bold text-gray-900 mb-6">Detailed Ratings</h3>
              <div class="space-y-6">
                <!-- Cleanliness -->
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <label class="text-gray-700 font-medium flex items-center gap-2">
                      <i class="fas fa-broom text-blue-600"></i> Cleanliness
                    </label>
                    <span class="text-lg font-semibold text-gray-900">{{ formData.cleanliness }}/5</span>
                  </div>
                  <div class="flex gap-2">
                    <button
                      v-for="star in 5"
                      :key="`clean-${star}`"
                      type="button"
                      @click="formData.cleanliness = star"
                      class="text-2xl transition-all duration-200 hover:scale-110"
                      :class="star <= formData.cleanliness ? 'text-blue-500' : 'text-gray-300'"
                    >
                      <i class="fas fa-star"></i>
                    </button>
                  </div>
                </div>

                <!-- Facility -->
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <label class="text-gray-700 font-medium flex items-center gap-2">
                      <i class="fas fa-home text-green-600"></i> Facility
                    </label>
                    <span class="text-lg font-semibold text-gray-900">{{ formData.facility }}/5</span>
                  </div>
                  <div class="flex gap-2">
                    <button
                      v-for="star in 5"
                      :key="`fac-${star}`"
                      type="button"
                      @click="formData.facility = star"
                      class="text-2xl transition-all duration-200 hover:scale-110"
                      :class="star <= formData.facility ? 'text-green-500' : 'text-gray-300'"
                    >
                      <i class="fas fa-star"></i>
                    </button>
                  </div>
                </div>

                <!-- Service -->
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <label class="text-gray-700 font-medium flex items-center gap-2">
                      <i class="fas fa-handshake text-purple-600"></i> Service
                    </label>
                    <span class="text-lg font-semibold text-gray-900">{{ formData.service }}/5</span>
                  </div>
                  <div class="flex gap-2">
                    <button
                      v-for="star in 5"
                      :key="`svc-${star}`"
                      type="button"
                      @click="formData.service = star"
                      class="text-2xl transition-all duration-200 hover:scale-110"
                      :class="star <= formData.service ? 'text-purple-500' : 'text-gray-300'"
                    >
                      <i class="fas fa-star"></i>
                    </button>
                  </div>
                </div>

                <!-- Value -->
                <div>
                  <div class="flex items-center justify-between mb-3">
                    <label class="text-gray-700 font-medium flex items-center gap-2">
                      <i class="fas fa-coins text-orange-600"></i> Value for Money
                    </label>
                    <span class="text-lg font-semibold text-gray-900">{{ formData.value }}/5</span>
                  </div>
                  <div class="flex gap-2">
                    <button
                      v-for="star in 5"
                      :key="`val-${star}`"
                      type="button"
                      @click="formData.value = star"
                      class="text-2xl transition-all duration-200 hover:scale-110"
                      :class="star <= formData.value ? 'text-orange-500' : 'text-gray-300'"
                    >
                      <i class="fas fa-star"></i>
                    </button>
                  </div>
                </div>
              </div>

              <p v-if="errors.ratings" class="text-red-600 text-sm mt-4">
                <i class="fas fa-exclamation-circle mr-2"></i>{{ errors.ratings }}
              </p>
            </div>

            <!-- Comment Section -->
            <div class="border-b border-gray-200 pb-8">
              <h3 class="text-lg font-bold text-gray-900 mb-4">Your Comment</h3>
              
              <div class="space-y-4">
                <div>
                  <label class="block text-gray-700 font-medium mb-2">
                    <i class="fas fa-comment mr-2 text-blue-600"></i>
                    Tell us about your experience
                  </label>
                  <textarea
                    v-model="formData.comment"
                    placeholder="Share your thoughts about the accommodation, staff, cleanliness, facilities, and overall experience..."
                    rows="6"
                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent resize-none"
                  ></textarea>
                  <div class="text-sm text-gray-500 mt-2">
                    {{ formData.comment.length }} / 1000 characters
                  </div>
                </div>
              </div>

              <p v-if="errors.comment" class="text-red-600 text-sm mt-2">
                <i class="fas fa-exclamation-circle mr-2"></i>{{ errors.comment }}
              </p>
            </div>

            <!-- Action Buttons -->
            <div class="flex gap-4 pt-4">
              <button
                type="submit"
                :disabled="isSubmitting"
                class="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium inline-flex items-center justify-center gap-2"
              >
                <i v-if="isSubmitting" class="fas fa-spinner fa-spin"></i>
                <i v-else class="fas fa-check"></i>
                <span v-if="isSubmitting">Submitting...</span>
                <span v-else>Submit Review</span>
              </button>
              
              <router-link
                to="/bookings"
                class="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium inline-flex items-center justify-center gap-2"
              >
                <i class="fas fa-times"></i> Cancel
              </router-link>
            </div>
          </form>
        </div>
      </div>

      <!-- Tips Section -->
      <div class="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 class="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
          <i class="fas fa-lightbulb"></i> Tips for Writing a Great Review
        </h3>
        <ul class="space-y-2 text-blue-800">
          <li class="flex gap-2">
            <i class="fas fa-check text-blue-600 mt-1"></i>
            <span>Be specific and honest about your experience</span>
          </li>
          <li class="flex gap-2">
            <i class="fas fa-check text-blue-600 mt-1"></i>
            <span>Mention both positive aspects and areas for improvement</span>
          </li>
          <li class="flex gap-2">
            <i class="fas fa-check text-blue-600 mt-1"></i>
            <span>Avoid personal attacks or irrelevant comments</span>
          </li>
          <li class="flex gap-2">
            <i class="fas fa-check text-blue-600 mt-1"></i>
            <span>Help other travelers make informed decisions</span>
          </li>
        </ul>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useReviewStore } from '@/components/stores/review/review.store'
import { toast } from 'vue-sonner'

const route = useRoute()
const router = useRouter()
const reviewStore = useReviewStore()

const bookingId = ref<string>('')
const propertyId = ref<string>('')
const isSubmitting = ref(false)
const formError = ref<string | null>(null)
const showSuccess = ref(false)

const formData = ref({
  overallRating: 0,
  cleanliness: 0,
  facility: 0,
  service: 0,
  value: 0,
  comment: ''
})

const errors = ref({
  overallRating: '',
  ratings: '',
  comment: ''
})

// Computed
const isFormValid = computed(() => {
  return (
    formData.value.overallRating > 0 &&
    formData.value.cleanliness > 0 &&
    formData.value.facility > 0 &&
    formData.value.service > 0 &&
    formData.value.value > 0 &&
    formData.value.comment.trim().length >= 10 &&
    formData.value.comment.length <= 1000
  )
})

// Methods
const getRatingText = (rating: number): string => {
  if (rating <= 1) return 'Poor'
  if (rating <= 2) return 'Fair'
  if (rating <= 3) return 'Good'
  if (rating <= 4) return 'Very Good'
  return 'Excellent'
}

const validateForm = (): boolean => {
  errors.value = {
    overallRating: '',
    ratings: '',
    comment: ''
  }

  let isValid = true

  if (formData.value.overallRating === 0) {
    errors.value.overallRating = 'Please select an overall rating'
    isValid = false
  }

  if (
    formData.value.cleanliness === 0 ||
    formData.value.facility === 0 ||
    formData.value.service === 0 ||
    formData.value.value === 0
  ) {
    errors.value.ratings = 'Please rate all categories'
    isValid = false
  }

  if (formData.value.comment.trim().length < 10) {
    errors.value.comment = 'Comment must be at least 10 characters long'
    isValid = false
  }

  if (formData.value.comment.length > 1000) {
    errors.value.comment = 'Comment must not exceed 1000 characters'
    isValid = false
  }

  return isValid
}

const handleSubmit = async () => {
  formError.value = null

  if (!validateForm()) {
    toast.error('Please fill in all required fields correctly')
    return
  }

  if (!bookingId.value) {
    formError.value = 'Booking ID is required. Please access this page from your booking details.'
    toast.error('Missing booking ID')
    return
  }

  isSubmitting.value = true

  try {
    console.log('🚀 Submitting review:', {
      bookingId: bookingId.value,
      propertyId: propertyId.value,
      ...formData.value
    })

    const reviewPayload = {
      bookingId: bookingId.value,
      cleanlinessRating: formData.value.cleanliness,
      facilityRating: formData.value.facility,
      serviceRating: formData.value.service,
      valueRating: formData.value.value,
      comment: formData.value.comment.trim()
    }

    // Call review store to create review
    await reviewStore.createReview(reviewPayload)

    showSuccess.value = true
    toast.success('Review submitted successfully!')

    // Redirect after 2 seconds
    setTimeout(() => {
      router.push({
        name: 'ReviewCustomer',
        query: { customerId: route.query.customerId }
      })
    }, 2000)
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to submit review'
    formError.value = errorMsg
    toast.error(errorMsg)
    console.error('❌ Error submitting review:', err)
  } finally {
    isSubmitting.value = false
  }
}

// Lifecycle
onMounted(() => {
  bookingId.value = (route.query.bookingId as string) || ''
  propertyId.value = (route.query.propertyId as string) || ''

  if (!bookingId.value) {
    formError.value = 'Error: No booking ID provided. Please access this page from your booking details.'
  }

  console.log('📝 Create review page loaded:', {
    bookingId: bookingId.value,
    propertyId: propertyId.value
  })
})
</script>

<style scoped>
body {
  background-color: #f9fafb;
}

/* Smooth star transitions */
.fa-star {
  transition: all 0.2s ease;
}

/* Form animation */
form {
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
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