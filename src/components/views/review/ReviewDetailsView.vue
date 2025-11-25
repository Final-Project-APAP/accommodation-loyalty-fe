<!-- filepath: c:\Users\rsula\Documents\Kuliah\APAP\tugas-individu\accommodation-2306222771-fe\src\components\views\review\ReviewDetailsView.vue -->

<template>
  <div class="review-details-view">
    <!-- Header -->
    <div class="details-header">
      <router-link to="/reviews" class="back-btn">
        <i class="fas fa-arrow-left"></i> Back to Reviews
      </router-link>
      <h1>Review Details</h1>
    </div>

    <!-- Loading State -->
    <div v-if="isLoading" class="loading-container">
      <div class="spinner"></div>
      <p>Loading review details...</p>
    </div>

    <!-- Error State -->
    <div v-if="displayError && !isLoading" class="alert alert-danger">
      <i class="fas fa-exclamation-circle"></i>
      <div>
        <strong>Error!</strong>
        <p>{{ displayError }}</p>
      </div>
      <router-link to="/reviews" class="btn btn-sm btn-secondary">
        <i class="fas fa-arrow-left"></i> Go Back
      </router-link>
    </div>

    <!-- Review Details Card -->
    <div v-if="reviewStore.currentReview && !isLoading" class="details-container">
      <div class="details-card">
        <!-- Overall Rating Section -->
        <div class="overall-section">
          <div class="overall-badge" :style="{ backgroundColor: ratingColor }">
            <span class="overall-value">{{ reviewStore.currentReview.overallRating.toFixed(1) }}</span>
            <span class="overall-text">{{ ratingText }}</span>
          </div>
          <div class="overall-info">
            <h2>{{ reviewStore.getRatingText(reviewStore.currentReview.overallRating) }} Review</h2>
            <p class="date">
              <i class="fas fa-calendar-alt"></i>
              {{ reviewStore.formatDate(reviewStore.currentReview.createdDate) }}
            </p>
          </div>
        </div>

        <!-- Booking & Property Info -->
        <div class="info-grid">
          <div class="info-box">
            <h4>Booking ID</h4>
            <p class="info-value">{{ reviewStore.currentReview.bookingId }}</p>
          </div>
          <div class="info-box">
            <h4>Customer ID</h4>
            <p class="info-value">{{ reviewStore.currentReview.customerId }}</p>
          </div>
          <div class="info-box">
            <h4>Property ID</h4>
            <p class="info-value">{{ reviewStore.currentReview.propertyId }}</p>
          </div>
        </div>

        <!-- Detailed Ratings Section -->
        <div class="ratings-section">
          <h3>Rating Breakdown</h3>
          <div class="detailed-ratings">
            <!-- Cleanliness Rating -->
            <div class="rating-detail">
              <div class="rating-header">
                <h4>
                  <i class="fas fa-broom"></i> Cleanliness
                </h4>
                <span class="rating-badge">{{ reviewStore.currentReview.cleanliness }}/5</span>
              </div>
              <div class="rating-bar">
                <div
                  class="rating-fill"
                  :style="{
                    width: (reviewStore.currentReview.cleanliness / 5) * 100 + '%'
                  }"
                ></div>
              </div>
              <div class="rating-stars">
                <i
                  v-for="star in 5"
                  :key="`clean-${star}`"
                  :class="['fas fa-star', star <= reviewStore.currentReview.cleanliness ? 'filled' : 'empty']"
                ></i>
              </div>
            </div>

            <!-- Facility Rating -->
            <div class="rating-detail">
              <div class="rating-header">
                <h4>
                  <i class="fas fa-home"></i> Facility
                </h4>
                <span class="rating-badge">{{ reviewStore.currentReview.facility }}/5</span>
              </div>
              <div class="rating-bar">
                <div
                  class="rating-fill"
                  :style="{
                    width: (reviewStore.currentReview.facility / 5) * 100 + '%'
                  }"
                ></div>
              </div>
              <div class="rating-stars">
                <i
                  v-for="star in 5"
                  :key="`fac-${star}`"
                  :class="['fas fa-star', star <= reviewStore.currentReview.facility ? 'filled' : 'empty']"
                ></i>
              </div>
            </div>

            <!-- Service Rating -->
            <div class="rating-detail">
              <div class="rating-header">
                <h4>
                  <i class="fas fa-handshake"></i> Service
                </h4>
                <span class="rating-badge">{{ reviewStore.currentReview.service }}/5</span>
              </div>
              <div class="rating-bar">
                <div
                  class="rating-fill"
                  :style="{
                    width: (reviewStore.currentReview.service / 5) * 100 + '%'
                  }"
                ></div>
              </div>
              <div class="rating-stars">
                <i
                  v-for="star in 5"
                  :key="`svc-${star}`"
                  :class="['fas fa-star', star <= reviewStore.currentReview.service ? 'filled' : 'empty']"
                ></i>
              </div>
            </div>

            <!-- Value Rating -->
            <div class="rating-detail">
              <div class="rating-header">
                <h4>
                  <i class="fas fa-coins"></i> Value
                </h4>
                <span class="rating-badge">{{ reviewStore.currentReview.value }}/5</span>
              </div>
              <div class="rating-bar">
                <div
                  class="rating-fill"
                  :style="{
                    width: (reviewStore.currentReview.value / 5) * 100 + '%'
                  }"
                ></div>
              </div>
              <div class="rating-stars">
                <i
                  v-for="star in 5"
                  :key="`val-${star}`"
                  :class="['fas fa-star', star <= reviewStore.currentReview.value ? 'filled' : 'empty']"
                ></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Comment Section -->
        <div class="comment-section">
          <h3>Comment</h3>
          <div class="comment-box">
            <p>{{ reviewStore.currentReview.comment }}</p>
          </div>
        </div>

        <!-- Actions -->
        <div class="actions-section">
          <router-link to="/reviews" class="btn btn-secondary">
            <i class="fas fa-arrow-left"></i> Back to Reviews
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useReviewStore } from '@/components/stores/review/review.store'
import { toast } from 'vue-sonner'

const router = useRouter()
const route = useRoute()
const reviewStore = useReviewStore()

// ✅ State
const isLoading = computed(() => reviewStore.isLoading)
const error = computed(() => reviewStore.error)
const localError = ref<string | null>(null)  // ✅ Tambah local error state

// ✅ Computed
const ratingColor = computed(() => {
  if (!reviewStore.currentReview) return '#ccc'
  return reviewStore.getRatingColor(reviewStore.currentReview.overallRating)
})

const ratingText = computed(() => {
  if (!reviewStore.currentReview) return 'N/A'
  return reviewStore.getRatingText(reviewStore.currentReview.overallRating)
})

// ✅ Display error - prioritas localError dulu, baru reviewStore.error
const displayError = computed(() => {
  return localError.value || error.value
})

// ✅ Lifecycle
onMounted(async () => {
  const reviewId = route.params.reviewId as string

  if (!reviewId) {
    localError.value = 'Review ID not found'  // ✅ Assign ke localError
    return
  }

  try {
    await reviewStore.getReviewById(reviewId)
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to load review'
    localError.value = errorMsg  // ✅ Assign ke localError
    console.error('❌ Error loading review:', err)
  }
})
</script>

<style scoped>
.review-details-view {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40px 20px;
}

.details-header {
  max-width: 900px;
  margin: 0 auto 30px;
  display: flex;
  align-items: center;
  gap: 20px;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: white;
  text-decoration: none;
  font-size: 14px;
  padding: 10px 16px;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  transition: all 0.3s;
}

.back-btn:hover {
  background-color: rgba(255, 255, 255, 0.2);
  transform: translateX(-4px);
}

.details-header h1 {
  color: white;
  font-size: 28px;
  margin: 0;
}

/* Loading State */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  color: white;
  gap: 16px;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* Alert */
.alert {
  max-width: 900px;
  margin: 0 auto 30px;
  padding: 20px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.alert-danger {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.alert-danger i {
  font-size: 24px;
  flex-shrink: 0;
}

.alert div {
  flex: 1;
}

/* Details Container */
.details-container {
  max-width: 900px;
  margin: 0 auto;
}

.details-card {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

/* Overall Section */
.overall-section {
  padding: 30px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  display: flex;
  align-items: center;
  gap: 20px;
}

.overall-badge {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  flex-shrink: 0;
}

.overall-value {
  font-size: 32px;
  font-weight: 700;
}

.overall-text {
  font-size: 11px;
  text-transform: uppercase;
  opacity: 0.9;
}

.overall-info h2 {
  margin: 0 0 8px;
  font-size: 24px;
}

.overall-info .date {
  margin: 0;
  font-size: 13px;
  opacity: 0.9;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Info Grid */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  padding: 24px;
  border-bottom: 1px solid #eee;
}

.info-box h4 {
  font-size: 11px;
  font-weight: 600;
  color: #667eea;
  text-transform: uppercase;
  margin: 0 0 6px;
}

.info-value {
  font-size: 14px;
  color: #333;
  margin: 0;
  word-break: break-all;
  font-family: 'Courier New', monospace;
  background-color: #f8f9fa;
  padding: 8px;
  border-radius: 4px;
}

/* Ratings Section */
.ratings-section {
  padding: 24px;
  border-bottom: 1px solid #eee;
}

.ratings-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 20px;
}

.detailed-ratings {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.rating-detail {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rating-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.rating-header h4 {
  font-size: 13px;
  font-weight: 600;
  color: #333;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.rating-header i {
  color: #667eea;
}

.rating-badge {
  background-color: #667eea;
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 600;
}

.rating-bar {
  height: 8px;
  background-color: #e9ecef;
  border-radius: 4px;
  overflow: hidden;
}

.rating-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  transition: width 0.3s ease;
}

.rating-stars {
  display: flex;
  gap: 4px;
}

.rating-stars i {
  font-size: 14px;
  color: #ffc107;
}

.rating-stars i.empty {
  color: #ddd;
}

/* Comment Section */
.comment-section {
  padding: 24px;
  border-bottom: 1px solid #eee;
}

.comment-section h3 {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin: 0 0 12px;
}

.comment-box {
  background-color: #f8f9fa;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.comment-box p {
  font-size: 14px;
  line-height: 1.6;
  color: #333;
  margin: 0;
}

/* Actions Section */
.actions-section {
  padding: 24px;
  display: flex;
  gap: 12px;
}

.btn {
  padding: 12px 20px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-decoration: none;
  transition: all 0.3s;
}

.btn-danger {
  background-color: #dc3545;
  color: white;
  flex: 1;
}

.btn-danger:hover {
  background-color: #c82333;
  transform: translateY(-2px);
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
  flex: 1;
}

.btn-secondary:hover {
  background-color: #5a6268;
  transform: translateY(-2px);
}

/* Responsive */
@media (max-width: 768px) {
  .review-details-view {
    padding: 20px;
  }

  .details-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .overall-section {
    flex-direction: column;
    text-align: center;
    gap: 12px;
  }

  .overall-info {
    width: 100%;
  }

  .overall-info h2 {
    font-size: 18px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .actions-section {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
</style>