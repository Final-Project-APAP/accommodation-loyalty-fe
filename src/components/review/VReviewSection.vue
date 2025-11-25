<!-- filepath: c:\Users\rsula\Documents\Kuliah\APAP\tugas-individu\accommodation-2306222771-fe\src\components\review\VReviewSection.vue -->

<template>
  <div class="review-section">
    <div class="review-container">
      <h2 class="review-title">Create Review</h2>
      
      <!-- Error Message -->
      <div v-if="errorMessage" class="alert alert-danger" role="alert">
        <i class="fas fa-exclamation-circle"></i>
        {{ errorMessage }}
      </div>

      <!-- Success Message -->
      <div v-if="successMessage" class="alert alert-success" role="alert">
        <i class="fas fa-check-circle"></i>
        {{ successMessage }}
      </div>

      <!-- Review Form -->
      <form @submit.prevent="handleSubmitReview" class="review-form">
        <!-- Booking ID (Hidden/Read-only) -->
        <div class="form-group">
          <label for="bookingId" class="form-label">
            <span class="required">*</span> Booking ID
          </label>
          <input
            id="bookingId"
            v-model="formData.bookingId"
            type="text"
            class="form-control"
            placeholder="Enter booking ID"
            required
            readonly
          />
          <small class="form-text text-muted">Auto-filled from booking</small>
        </div>

        <!-- Cleanliness Rating -->
        <div class="form-group">
          <label for="cleanlinessRating" class="form-label">
            <span class="required">*</span> Cleanliness Rating
          </label>
          <div class="rating-container">
            <div class="rating-stars">
              <i
                v-for="star in 5"
                :key="`cleanliness-${star}`"
                :class="[
                  'fas fa-star',
                  star <= formData.cleanlinessRating ? 'filled' : 'empty'
                ]"
                @click="formData.cleanlinessRating = star"
                @keydown.enter="formData.cleanlinessRating = star"
                role="button"
                tabindex="0"
                class="rating-star"
              ></i>
            </div>
            <span class="rating-value">{{ formData.cleanlinessRating }}/5</span>
          </div>
          <small class="form-text text-muted">Click on stars to rate</small>
        </div>

        <!-- Facility Rating -->
        <div class="form-group">
          <label for="facilityRating" class="form-label">
            <span class="required">*</span> Facility Rating
          </label>
          <div class="rating-container">
            <div class="rating-stars">
              <i
                v-for="star in 5"
                :key="`facility-${star}`"
                :class="[
                  'fas fa-star',
                  star <= formData.facilityRating ? 'filled' : 'empty'
                ]"
                @click="formData.facilityRating = star"
                @keydown.enter="formData.facilityRating = star"
                role="button"
                tabindex="0"
                class="rating-star"
              ></i>
            </div>
            <span class="rating-value">{{ formData.facilityRating }}/5</span>
          </div>
          <small class="form-text text-muted">Click on stars to rate</small>
        </div>

        <!-- Service Rating -->
        <div class="form-group">
          <label for="serviceRating" class="form-label">
            <span class="required">*</span> Service Rating
          </label>
          <div class="rating-container">
            <div class="rating-stars">
              <i
                v-for="star in 5"
                :key="`service-${star}`"
                :class="[
                  'fas fa-star',
                  star <= formData.serviceRating ? 'filled' : 'empty'
                ]"
                @click="formData.serviceRating = star"
                @keydown.enter="formData.serviceRating = star"
                role="button"
                tabindex="0"
                class="rating-star"
              ></i>
            </div>
            <span class="rating-value">{{ formData.serviceRating }}/5</span>
          </div>
          <small class="form-text text-muted">Click on stars to rate</small>
        </div>

        <!-- Value Rating -->
        <div class="form-group">
          <label for="valueRating" class="form-label">
            <span class="required">*</span> Value Rating
          </label>
          <div class="rating-container">
            <div class="rating-stars">
              <i
                v-for="star in 5"
                :key="`value-${star}`"
                :class="[
                  'fas fa-star',
                  star <= formData.valueRating ? 'filled' : 'empty'
                ]"
                @click="formData.valueRating = star"
                @keydown.enter="formData.valueRating = star"
                role="button"
                tabindex="0"
                class="rating-star"
              ></i>
            </div>
            <span class="rating-value">{{ formData.valueRating }}/5</span>
          </div>
          <small class="form-text text-muted">Click on stars to rate</small>
        </div>

        <!-- Comment -->
        <div class="form-group">
          <label for="comment" class="form-label">
            <span class="required">*</span> Comment
          </label>
          <textarea
            id="comment"
            v-model="formData.comment"
            class="form-control"
            placeholder="Share your experience (max 255 characters)"
            rows="5"
            maxlength="255"
            required
          ></textarea>
          <small class="form-text text-muted">
            {{ formData.comment.length }}/255 characters
          </small>
        </div>

        <!-- Overall Rating Display -->
        <div class="overall-rating">
          <h4>Overall Rating</h4>
          <div class="overall-rating-display">
            <span class="overall-value">{{ overallRating.toFixed(1) }}</span>
            <span class="overall-stars">
              <i
                v-for="star in 5"
                :key="`overall-${star}`"
                :class="['fas fa-star', star <= Math.round(overallRating) ? 'filled' : 'empty']"
              ></i>
            </span>
          </div>
        </div>

        <!-- Buttons -->
        <div class="button-group">
          <button
            type="submit"
            class="btn btn-primary"
            :disabled="isLoading || !isFormValid"
          >
            <i v-if="isLoading" class="fas fa-spinner fa-spin"></i>
            <span v-if="isLoading">Submitting...</span>
            <span v-else>Submit Review</span>
          </button>
          <button
            type="button"
            class="btn btn-secondary"
            @click="resetForm"
            :disabled="isLoading"
          >
            Reset
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useReviewStore } from '@/components/stores/review/review.store'
import { useRouter } from 'vue-router'
import type { CreateReviewRequest } from '@/components/interfaces/review.interface'

interface Props {
  bookingId?: string
  propertyId?: string  // ✅ ADD: Accept propertyId prop
  onSuccess?: (message: string) => void
  onError?: (error: string) => void
}

const props = withDefaults(defineProps<Props>(), {
  bookingId: '',
  propertyId: '',  // ✅ ADD
  onSuccess: undefined,
  onError: undefined
})

const router = useRouter()  // ✅ ADD: Import router
const reviewStore = useReviewStore()

// ✅ Form Data
const formData = ref<CreateReviewRequest>({
  bookingId: props.bookingId || '',
  cleanlinessRating: 0,
  facilityRating: 0,
  serviceRating: 0,
  valueRating: 0,
  comment: ''
});

const errorMessage = ref('');
const successMessage = ref('');

// ✅ Computed
const overallRating = computed(() => {
  const { cleanlinessRating, facilityRating, serviceRating, valueRating } = formData.value;
  const count = [cleanlinessRating, facilityRating, serviceRating, valueRating].filter(r => r > 0).length;
  
  if (count === 0) return 0;
  
  const sum = cleanlinessRating + facilityRating + serviceRating + valueRating;
  return sum / 4;
});

const isFormValid = computed(() => {
  return (
    formData.value.bookingId.trim() !== '' &&
    formData.value.cleanlinessRating > 0 &&
    formData.value.facilityRating > 0 &&
    formData.value.serviceRating > 0 &&
    formData.value.valueRating > 0 &&
    formData.value.comment.trim().length > 0
  );
});

const isLoading = computed(() => reviewStore.isLoading);

// ✅ Methods
const handleSubmitReview = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  try {
    if (!isFormValid.value) {
      errorMessage.value = 'Please fill all required fields with valid ratings'
      return
    }

    await reviewStore.createReview(formData.value)
    
    successMessage.value = '✅ Review submitted successfully!'
    
    if (props.onSuccess) {
      props.onSuccess('Review created successfully')
    }

    // ✅ UPDATED: Redirect to Review Property page after 2 seconds
    setTimeout(() => {
      if (props.propertyId) {
        router.push({
          name: 'ReviewProperty',
          query: { propertyId: props.propertyId }
        })
      } else {
        // Fallback to bookings if no propertyId
        router.push('/bookings')
      }
    }, 2000)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Failed to submit review'
    
    if (props.onError) {
      props.onError(errorMessage.value)
    }
    
    console.error('❌ Error submitting review:', error)
  }
};

const resetForm = () => {
  formData.value = {
    bookingId: props.bookingId || '',
    cleanlinessRating: 0,
    facilityRating: 0,
    serviceRating: 0,
    valueRating: 0,
    comment: ''
  };
  errorMessage.value = '';
  successMessage.value = '';
};

// ✅ Lifecycle
onMounted(() => {
  if (props.bookingId) {
    formData.value.bookingId = props.bookingId;
  }
});

// ✅ Expose untuk parent component
defineExpose({
  resetForm,
  formData
});
</script>

<style scoped>
.review-section {
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 8px;
}

.review-container {
  max-width: 600px;
  margin: 0 auto;
  background-color: white;
  padding: 30px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.review-title {
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 24px;
  color: #333;
}

.review-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.required {
  color: #dc3545;
  margin-right: 4px;
}

.form-control {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s;
}

.form-control:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.1);
}

.form-control[readonly] {
  background-color: #e9ecef;
  cursor: not-allowed;
}

textarea.form-control {
  resize: vertical;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.form-text {
  font-size: 12px;
  color: #6c757d;
}

/* Rating Styles */
.rating-container {
  display: flex;
  align-items: center;
  gap: 16px;
}

.rating-stars {
  display: flex;
  gap: 8px;
}

.rating-star {
  font-size: 24px;
  cursor: pointer;
  transition: all 0.2s;
  outline: none;
}

.rating-star.filled {
  color: #ffc107;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.rating-star.empty {
  color: #ddd;
}

.rating-star:hover,
.rating-star:focus {
  transform: scale(1.2);
}

.rating-value {
  font-weight: 600;
  color: #333;
  min-width: 50px;
  font-size: 14px;
}

/* Overall Rating Display */
.overall-rating {
  padding: 16px;
  background-color: #f0f8ff;
  border-radius: 6px;
  border-left: 4px solid #007bff;
}

.overall-rating h4 {
  margin: 0 0 12px 0;
  color: #333;
  font-size: 14px;
  font-weight: 600;
}

.overall-rating-display {
  display: flex;
  align-items: center;
  gap: 12px;
}

.overall-value {
  font-size: 28px;
  font-weight: 700;
  color: #007bff;
}

.overall-stars {
  display: flex;
  gap: 4px;
}

.overall-stars i {
  font-size: 18px;
  color: #ffc107;
}

/* Button Styles */
.button-group {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

.btn {
  padding: 10px 16px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex: 1;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #0056b3;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 123, 255, 0.3);
}

.btn-primary:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  opacity: 0.6;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background-color: #5a6268;
  transform: translateY(-2px);
}

.btn-secondary:disabled {
  background-color: #ccc;
  cursor: not-allowed;
  opacity: 0.6;
}

/* Alert Styles */
.alert {
  padding: 12px 16px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.alert-danger {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.alert-success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

/* Responsive */
@media (max-width: 600px) {
  .review-container {
    padding: 20px;
  }

  .rating-container {
    flex-wrap: wrap;
  }

  .rating-star {
    font-size: 20px;
  }

  .button-group {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
</style>