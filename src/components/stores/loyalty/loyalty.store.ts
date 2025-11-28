import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  LoyaltyPointsResponse,
  AddLoyaltyPointsRequest,
  CouponResponse,
  CreateCouponRequest,
  UpdateCouponRequest,
  PurchaseCouponRequest,
  UseCouponRequest,
  PurchasedCoupon,
  CustomerLoyaltySummary,
  LoyaltyStats
} from '@/components/interfaces/loyalty.interface'

// ✅ Get API URL from .env
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
const LOYALTY_BASE_URL = `${API_URL}/loyalty`

export const useLoyaltyStore = defineStore('loyalty', () => {
  // ============================================
  // STATE
  // ============================================

  // Loyalty Points
  const loyaltyPoints = ref<LoyaltyPointsResponse | null>(null)
  const totalPoints = ref(0)

  // Coupons
  const allCoupons = ref<CouponResponse[]>([])
  const purchasedCoupons = ref<CouponResponse[]>([])

  // UI State
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // ============================================
  // COMPUTED PROPERTIES
  // ============================================

  const hasLoyaltyPoints = computed(() => loyaltyPoints.value !== null)

  const totalCoupons = computed(() => allCoupons.value.length)

  const totalPurchasedCoupons = computed(() => purchasedCoupons.value.length)

  const loyaltyStats = computed((): LoyaltyStats => {
    return {
      totalPoints: totalPoints.value,
      couponsOwned: totalPurchasedCoupons.value,
      couponsUsed: 0, // This would need additional tracking
      totalSavings: 0 // This would need calculation from used coupons
    }
  })

  const customerLoyaltySummary = computed((): CustomerLoyaltySummary | null => {
    if (!loyaltyPoints.value) return null

    return {
      customerId: loyaltyPoints.value.customerId,
      totalPoints: loyaltyPoints.value.points,
      purchasedCoupons: purchasedCoupons.value.map(coupon => ({
        id: '', // Would be populated from API response
        code: '', // Would be populated from API response
        customerId: loyaltyPoints.value!.customerId,
        couponId: coupon.couponId,
        purchasedDate: new Date().toISOString(),
        usedDate: null
      })),
      availableCoupons: allCoupons.value
    }
  })

  // ============================================
  // METHODS - LOYALTY POINTS
  // ============================================

  /**
   * Get loyalty points untuk customer tertentu
   */
  const getLoyaltyPoints = async (customerId: string): Promise<LoyaltyPointsResponse | null> => {
    isLoading.value = true
    error.value = null

    try {
      const url = `${LOYALTY_BASE_URL}/points/${customerId}`
      console.log('🔄 Fetching loyalty points from:', url)

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch loyalty points: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('✅ Loyalty points fetched:', data.data)

      loyaltyPoints.value = data.data
      totalPoints.value = data.data.points

      return data.data
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch loyalty points'
      error.value = errorMsg
      console.error('❌ Error fetching loyalty points:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Add loyalty points (Admin/Internal use)
   */
  const addLoyaltyPoints = async (request: AddLoyaltyPointsRequest): Promise<LoyaltyPointsResponse | null> => {
    isLoading.value = true
    error.value = null

    try {
      const url = `${LOYALTY_BASE_URL}/points/add`
      console.log('🔄 Adding loyalty points at:', url)

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
          'x-api-key': localStorage.getItem('apiKey') || ''
        },
        body: JSON.stringify(request)
      })

      if (!response.ok) {
        throw new Error(`Failed to add loyalty points: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('✅ Loyalty points added:', data.data)

      loyaltyPoints.value = data.data
      totalPoints.value = data.data.points

      return data.data
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to add loyalty points'
      error.value = errorMsg
      console.error('❌ Error adding loyalty points:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  // ============================================
  // METHODS - COUPONS
  // ============================================

  /**
   * Get semua coupons yang tersedia
   */
  const getAllCoupons = async (): Promise<CouponResponse[]> => {
    isLoading.value = true
    error.value = null

    try {
      const url = `${LOYALTY_BASE_URL}/coupons`
      console.log('🔄 Fetching all coupons from:', url)

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch coupons: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('✅ Coupons fetched:', data.data)

      allCoupons.value = data.data || []
      return allCoupons.value
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch coupons'
      error.value = errorMsg
      console.error('❌ Error fetching coupons:', err)
      return []
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Get detail coupon tertentu
   */
  const getCouponDetail = async (couponId: string): Promise<CouponResponse | null> => {
    isLoading.value = true
    error.value = null

    try {
      // ✅ Validate coupon ID first
      console.log('🔍 Validating coupon ID:', couponId)
      
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
      if (!uuidRegex.test(couponId)) {
        throw new Error(`Invalid coupon ID format: ${couponId}. Expected UUID format.`)
      }

      const url = `${LOYALTY_BASE_URL}/coupons/${couponId}`
      console.log('🔄 Fetching coupon detail from:', url)

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      })

      console.log('📊 Response status:', response.status)
      console.log('📊 Response OK:', response.ok)

      if (!response.ok) {
        const errorData = await response.json().catch(() => null)
        console.error('❌ Error response data:', errorData)
        throw new Error(
          errorData?.message || 
          `Failed to fetch coupon detail: ${response.status} ${response.statusText}`
        )
      }

      const data = await response.json()
      console.log('✅ Coupon detail response:', data)
      console.log('✅ Coupon detail data:', data.data)

      if (!data.data) {
        throw new Error('No data in response')
      }

      return data.data
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch coupon detail'
      error.value = errorMsg
      console.error('❌ Error fetching coupon detail:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Create coupon baru (Admin only)
   */
  const createCoupon = async (request: CreateCouponRequest): Promise<CouponResponse | null> => {
    isLoading.value = true
    error.value = null

    try {
      const url = `${LOYALTY_BASE_URL}/coupons/create`
      console.log('🔄 Creating coupon at:', url)

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(request)
      })

      if (!response.ok) {
        throw new Error(`Failed to create coupon: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('✅ Coupon created:', data.data)

      // Add ke list jika tidak ada
      if (!allCoupons.value.find(c => c.couponId === data.data.couponId)) {
        allCoupons.value.push(data.data)
      }

      return data.data
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create coupon'
      error.value = errorMsg
      console.error('❌ Error creating coupon:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Update coupon (Admin only)
   */
  const updateCoupon = async (request: UpdateCouponRequest): Promise<CouponResponse | null> => {
    isLoading.value = true
    error.value = null

    try {
      const url = `${LOYALTY_BASE_URL}/coupons/update`
      console.log('🔄 Updating coupon at:', url)

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(request)
      })

      if (!response.ok) {
        throw new Error(`Failed to update coupon: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('✅ Coupon updated:', data.data)

      // Update di list
      const index = allCoupons.value.findIndex(c => c.couponId === request.couponId)
      if (index !== -1) {
        allCoupons.value[index] = data.data
      }

      return data.data
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to update coupon'
      error.value = errorMsg
      console.error('❌ Error updating coupon:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  // ============================================
  // METHODS - PURCHASED COUPONS
  // ============================================

  /**
   * Get semua purchased coupons customer
   */
  const getAllPurchasedCoupons = async (customerId: string): Promise<CouponResponse[]> => {
    isLoading.value = true
    error.value = null

    try {
      const url = `${LOYALTY_BASE_URL}/purchased-coupons/${customerId}`
      console.log('🔄 Fetching purchased coupons from:', url)

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch purchased coupons: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('✅ Purchased coupons fetched:', data.data)

      purchasedCoupons.value = data.data || []
      return purchasedCoupons.value
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to fetch purchased coupons'
      error.value = errorMsg
      console.error('❌ Error fetching purchased coupons:', err)
      return []
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Purchase coupon dengan loyalty points
   */
  const purchaseCoupon = async (request: PurchaseCouponRequest): Promise<CouponResponse | null> => {
    isLoading.value = true
    error.value = null

    try {
      const url = `${LOYALTY_BASE_URL}/coupons/purchase`
      console.log('🔄 Purchasing coupon at:', url)

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(request)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || `Failed to purchase coupon: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('✅ Coupon purchased:', data.data)

      // Add ke purchased list
      if (!purchasedCoupons.value.find(c => c.couponId === request.couponId)) {
        purchasedCoupons.value.push(data.data)
      }

      // Update loyalty points jika ada
      if (loyaltyPoints.value) {
        const coupon = allCoupons.value.find(c => c.couponId === request.couponId)
        if (coupon) {
          loyaltyPoints.value.points -= coupon.points
          totalPoints.value = loyaltyPoints.value.points
        }
      }

      return data.data
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to purchase coupon'
      error.value = errorMsg
      console.error('❌ Error purchasing coupon:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  /**
   * Use coupon saat booking
   */
  const useCoupon = async (request: UseCouponRequest): Promise<any | null> => {
    isLoading.value = true
    error.value = null

    try {
      const url = `${LOYALTY_BASE_URL}/purchased-coupons/use`
      console.log('🔄 Using coupon at:', url)

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
          'x-api-key': localStorage.getItem('apiKey') || ''
        },
        body: JSON.stringify(request)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || `Failed to use coupon: ${response.statusText}`)
      }

      const data = await response.json()
      console.log('✅ Coupon used:', data.data)

      return data.data
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to use coupon'
      error.value = errorMsg
      console.error('❌ Error using coupon:', err)
      return null
    } finally {
      isLoading.value = false
    }
  }

  // ============================================
  // UTILITY METHODS
  // ============================================

  /**
   * Clear error message
   */
  const clearError = () => {
    error.value = null
  }

  /**
   * Reset store ke initial state
   */
  const resetStore = () => {
    loyaltyPoints.value = null
    totalPoints.value = 0
    allCoupons.value = []
    purchasedCoupons.value = []
    error.value = null
  }

  /**
   * Load complete loyalty data untuk customer
   */
  const loadCompleteCustomerLoyaltyData = async (customerId: string): Promise<boolean> => {
    try {
      console.log('🔄 Loading complete loyalty data for customer:', customerId)

      // Load loyalty points
      await getLoyaltyPoints(customerId)

      // Load all available coupons
      await getAllCoupons()

      // Load purchased coupons
      await getAllPurchasedCoupons(customerId)

      console.log('✅ Complete loyalty data loaded')
      return true
    } catch (err) {
      console.error('❌ Error loading complete loyalty data:', err)
      return false
    }
  }

  // ============================================
  // EXPORTS
  // ============================================

  return {
    // State
    loyaltyPoints,
    totalPoints,
    allCoupons,
    purchasedCoupons,
    isLoading,
    error,

    // Computed
    hasLoyaltyPoints,
    totalCoupons,
    totalPurchasedCoupons,
    loyaltyStats,
    customerLoyaltySummary,

    // Methods - Loyalty Points
    getLoyaltyPoints,
    addLoyaltyPoints,

    // Methods - Coupons
    getAllCoupons,
    getCouponDetail,
    createCoupon,
    updateCoupon,

    // Methods - Purchased Coupons
    getAllPurchasedCoupons,
    purchaseCoupon,
    useCoupon,

    // Utility
    clearError,
    resetStore,
    loadCompleteCustomerLoyaltyData
  }
})