import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { toast } from 'vue-sonner'
import { getAuthHeaders } from '@/components/utils/auth'  // ✅ ADD
import type { 
  CreateReviewRequest, 
  ReviewResponse,
  BaseResponseDTO
} from '@/components/interfaces/review.interface'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export const useReviewStore = defineStore('review', () => {
  // ✅ State
  const reviews = ref<ReviewResponse[]>([])
  const currentReview = ref<ReviewResponse | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // ✅ Computed
  const hasReviews = computed(() => reviews.value.length > 0)
  const totalReviews = computed(() => reviews.value.length)
  const averageRating = computed(() => {
    if (reviews.value.length === 0) return 0
    const sum = reviews.value.reduce((acc, review) => acc + review.overallRating, 0)
    return sum / reviews.value.length
  })

  const sortedReviews = computed(() => {
    console.log('🔍 Computing sortedReviews:')
    console.log('  📊 reviewStore.reviews.length:', reviews.value.length)
    console.log('  📊 reviewStore.reviews:', reviews.value)
  })

  // ✅ Helper Functions
  const setLoading = (state: boolean) => {
    isLoading.value = state
  }

  const setError = (message: string) => {
    error.value = message
  }

  const clearError = () => {
    error.value = null
  }

  // ✅ Type guard untuk response
  const parseReviewResponse = (data: any): ReviewResponse | null => {
    if (!data) return null

    try {
      return {
        reviewId: data.reviewId || '',
        accommodationId: data.accommodationId || '',
        overallRating: data.overallRating || 0,
        cleanliness: data.cleanliness || 0,
        facility: data.facility || 0,
        service: data.service || 0,
        value: data.value || 0,
        comment: data.comment || '',
        customerId: data.customerId || '',
        propertyId: data.propertyId || '',
        createdDate: data.createdDate || new Date().toISOString(),
      } as ReviewResponse
    } catch (err) {
      console.error('❌ Error parsing review response:', err, data)
      return null
    }
  }

  // ✅ Get all reviews by customer ID
  const getAllReviewsByCustomerId = async (customerId: string): Promise<ReviewResponse[]> => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/review?customerId=${customerId}`
      console.log('🚀 Fetching reviews by customer ID from:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'GET',
        headers  // ✅ USE auth headers
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: BaseResponseDTO<ReviewResponse[]> = await response.json()
      console.log('📊 Raw API response:', data)

      // ✅ FIX: Handle berbagai format response
      let reviewsData: ReviewResponse[] = []

      if (data.data && Array.isArray(data.data)) {
        // Standard response format: { status: 200, data: [...] }
        reviewsData = data.data
          .map(item => parseReviewResponse(item))
          .filter((item): item is ReviewResponse => item !== null)
      } else if (Array.isArray(data)) {
        // Direct array response: [...]
        reviewsData = (data as any[])
          .map(item => parseReviewResponse(item))
          .filter((item): item is ReviewResponse => item !== null)
      } else if (data.status === 200) {
        reviewsData = []
      }

      reviews.value = reviewsData
      console.log('✅ Parsed reviews:', reviewsData)

      if (reviewsData.length > 0) {
        toast.success('Reviews Loaded Successfully! ⭐', {
          description: `Found ${reviewsData.length} review(s)`
        })
      } else {
        console.log('📋 No reviews found for this customer')
      }

      return reviewsData

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch reviews'
      setError(message)
      console.error('❌ Error fetching reviews by customer ID:', err)

      toast.error('Failed to Load Reviews', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Get all reviews by property ID
  const getAllReviewsByPropertyId = async (propertyId: string): Promise<ReviewResponse[]> => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/review?propertyId=${propertyId}`
      console.log('🚀 Fetching reviews by property ID from:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'GET',
        headers  // ✅ USE auth headers
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: BaseResponseDTO<ReviewResponse[]> = await response.json()
      console.log('📊 Raw API response:', data)

      // ✅ Handle berbagai format response
      let reviewsData: ReviewResponse[] = []

      if (data.data && Array.isArray(data.data)) {
        reviewsData = data.data
          .map(item => parseReviewResponse(item))
          .filter((item): item is ReviewResponse => item !== null)
      } else if (Array.isArray(data)) {
        reviewsData = (data as any[])
          .map(item => parseReviewResponse(item))
          .filter((item): item is ReviewResponse => item !== null)
      }

      reviews.value = reviewsData
      console.log('✅ Parsed reviews:', reviewsData)

      if (reviewsData.length > 0) {
        const avgRating = (reviewsData.reduce((sum, r) => sum + r.overallRating, 0) / reviewsData.length).toFixed(1)
        toast.success('Property Reviews Loaded! ⭐', {
          description: `${reviewsData.length} review(s) • Average: ${avgRating}/5`
        })
      } else {
        console.log('📋 No reviews found for this property')
      }

      return reviewsData

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch reviews'
      setError(message)
      console.error('❌ Error fetching reviews by property ID:', err)

      toast.error('Failed to Load Reviews', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Get review by ID
  const getReviewById = async (reviewId: string): Promise<ReviewResponse | null> => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/review/${reviewId}`
      console.log('🚀 Fetching review by ID from:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'GET',
        headers  // ✅ USE auth headers
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`
        
        try {
          const errorData = await response.json()
          if (errorData.message) {
            errorMessage = errorData.message
          }
        } catch (parseError) {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(errorMessage)
      }

      const data: BaseResponseDTO<ReviewResponse> = await response.json()
      console.log('📊 Raw API response:', data)

      // ✅ FIX: Parse response data
      const parsedReview = parseReviewResponse(data.data)

      if (!parsedReview) {
        throw new Error('Review not found or invalid format')
      }

      currentReview.value = parsedReview
      console.log('✅ Current review set:', parsedReview)

      toast.info('Review Details Loaded! 📝', {
        description: `Overall Rating: ${parsedReview.overallRating}/5`
      })

      return parsedReview

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch review'
      setError(message)
      console.error('❌ Error fetching review:', err)

      toast.error('Failed to Load Review', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Create review
  const createReview = async (payload: CreateReviewRequest): Promise<ReviewResponse | null> => {
    try {
      setLoading(true)
      clearError()

      // ✅ Validate ratings
      const ratings = [
        payload.cleanlinessRating,
        payload.facilityRating,
        payload.serviceRating,
        payload.valueRating
      ]

      if (ratings.some(r => r < 1 || r > 5)) {
        throw new Error('All ratings must be between 1 and 5')
      }

      if (!payload.comment || payload.comment.trim().length === 0) {
        throw new Error('Comment is required')
      }

      const url = `${API_BASE_URL}/review/create`
      console.log('🚀 Creating review at:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'POST',
        headers,  // ✅ USE auth headers
        body: JSON.stringify(payload)
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`
        
        try {
          const errorData = await response.json()
          if (errorData.message) {
            errorMessage = errorData.message
          }
        } catch (parseError) {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(errorMessage)
      }

      const data: BaseResponseDTO<ReviewResponse> = await response.json()
      console.log('📊 Raw API response:', data)

      // ✅ FIX: Parse response data
      const parsedReview = parseReviewResponse(data.data)

      if (!parsedReview) {
        throw new Error('Failed to parse created review')
      }

      reviews.value.push(parsedReview)
      currentReview.value = parsedReview
      console.log('✅ Review created:', parsedReview)

      // ✅ Success toast with action
      toast.success('Review Submitted Successfully! 🎉', {
        description: `Overall Rating: ${parsedReview.overallRating}/5 • Thank you for sharing!`,
        action: {
          label: 'View',
          onClick: () => {
            currentReview.value = parsedReview
          }
        }
      })

      return parsedReview

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create review'
      setError(message)
      console.error('❌ Error creating review:', err)

      toast.error('Failed to Submit Review', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Reset store
  const resetReviewStore = () => {
    reviews.value = []
    currentReview.value = null
    error.value = null
    isLoading.value = false
  }

  // ✅ Utility functions
  const getRatingColor = (rating: number): string => {
    if (rating >= 4.5) return '#28a745' // Green
    if (rating >= 3.5) return '#ffc107' // Yellow
    if (rating >= 2.5) return '#fd7e14' // Orange
    return '#dc3545' // Red
  }

  const getRatingText = (rating: number): string => {
    if (rating >= 4.5) return 'Excellent'
    if (rating >= 3.5) return 'Good'
    if (rating >= 2.5) return 'Average'
    if (rating >= 1.5) return 'Poor'
    return 'Very Poor'
  }

  const formatDate = (dateString: string): string => {
    try {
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

  return {
    // State
    reviews,
    currentReview,
    isLoading,
    error,

    // Computed
    hasReviews,
    totalReviews,
    averageRating,
    sortedReviews,

    // Actions
    clearError,
    setLoading,
    getAllReviewsByCustomerId,
    getAllReviewsByPropertyId,
    getReviewById,
    createReview,
    resetReviewStore,

    // Utils
    getRatingColor,
    getRatingText,
    formatDate
  }
})