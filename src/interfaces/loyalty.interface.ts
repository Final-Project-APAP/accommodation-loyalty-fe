/**
 * Response DTO untuk mendapatkan loyalty points customer
 */
export interface LoyaltyPointsResponse {
  customerId: string // UUID format
  points: number
}

/**
 * Request DTO untuk menambahkan loyalty points
 */
export interface AddLoyaltyPointsRequest {
  customerId: string // UUID format
  points: number // Min: 1
}

// ============================================
// COUPON INTERFACES
// ============================================

/**
 * Response DTO untuk mendapatkan detail coupon
 */
export interface CouponResponse {
  couponId: string // UUID format
  couponName: string
  description: string
  points: number // Points required to purchase
  percentOff: number // Discount percentage (1-100)
}

/**
 * Request DTO untuk membuat coupon baru (Admin only)
 */
export interface CreateCouponRequest {
  couponName: string // Max: 100 chars
  description: string // Max: 255 chars
  points: number // Min: 1
  percentOff: number // Min: 1, Max: 100
}

/**
 * Request DTO untuk update coupon (Admin only)
 */
export interface UpdateCouponRequest extends CreateCouponRequest {
  couponId: string // UUID format - ADD THIS
}

/**
 * Request DTO untuk membeli coupon dengan loyalty points
 */
export interface PurchaseCouponRequest {
  customerId: string // UUID format
  couponId: string // UUID format
}

/**
 * Response DTO untuk purchased coupon
 */
export interface PurchasedCouponResponse {
  percentOff: number
}

/**
 * Request DTO untuk menggunakan coupon saat booking
 */
export interface UseCouponRequest {
  code: string // Coupon code, Max: 100 chars
  customerId: string // UUID format
}

// ============================================
// PURCHASED COUPON INTERFACES
// ============================================

/**
 * Detail purchased coupon yang dimiliki customer
 */
export interface PurchasedCoupon {
  id: string // UUID format
  code: string
  customerId: string // UUID format
  couponId: string // UUID format
  purchasedDate: string // ISO DateTime
  usedDate: string | null // ISO DateTime, null jika belum digunakan
}

/**
 * Extended Purchased Coupon dengan coupon details
 */
export interface PurchasedCouponDetail extends PurchasedCoupon {
  coupon?: CouponResponse
}

/**
 * List of purchased coupons dengan coupon details
 */
export interface PurchasedCouponWithDetails extends PurchasedCoupon {
  coupon?: CouponResponse
}

// ============================================
// COMBINED INTERFACES
// ============================================

/**
 * Customer loyalty summary yang menggabungkan points dan coupons
 */
export interface CustomerLoyaltySummary {
  customerId: string
  totalPoints: number
  purchasedCoupons: PurchasedCoupon[]
  availableCoupons: CouponResponse[]
}

/**
 * Coupon dengan status pembelian untuk customer
 */
export interface CouponWithPurchaseStatus extends CouponResponse {
  isPurchased: boolean
  isUsed: boolean
  purchasedDate?: string
}

// ============================================
// API REQUEST/RESPONSE WRAPPERS
// ============================================

/**
 * Generic API Response wrapper
 */
export interface ApiResponse<T> {
  status: number
  message: string
  data?: T
  error?: string
}

/**
 * API Response untuk list data dengan pagination
 */
export interface PaginatedResponse<T> {
  status: number
  message: string
  data: {
    content: T[]
    totalElements: number
    totalPages: number
    currentPage: number
    pageSize: number
  }
  error?: string
}

/**
 * API Response untuk list purchased coupons
 */
export interface GetPurchasedCouponsResponse {
  purchasedCoupons: PurchasedCouponDetail[]
  totalCount: number
  usedCount: number
  availableCount: number
}

// ============================================
// FORM STATE INTERFACES
// ============================================

/**
 * State untuk coupon management form
 */
export interface CouponFormState {
  couponName: string
  description: string
  points: number
  percentOff: number
  // ✅ NOTE: couponId TIDAK ada di form state, hanya di UpdateCouponRequest
}

/**
 * State untuk purchase coupon
 */
export interface PurchaseCouponFormState {
  selectedCouponId: string | null
  customerId: string
  confirming: boolean
}

/**
 * State untuk use coupon
 */
export interface UseCouponFormState {
  couponCode: string
  customerId: string
  applying: boolean
}

// ============================================
// DISPLAY/UI INTERFACES
// ============================================

/**
 * Coupon card untuk display di UI
 */
export interface CouponCard {
  id: string
  name: string
  description: string
  pointsRequired: number
  discount: number
  discountLabel: string
  status: 'available' | 'purchased' | 'used'
  usedDate?: string
}

/**
 * Loyalty statistics untuk dashboard
 */
export interface LoyaltyStats {
  totalPoints: number
  couponsOwned: number
  couponsUsed: number
  totalSavings: number
}

// ============================================
// ERROR HANDLING
// ============================================

/**
 * Loyalty-specific error messages
 */
export enum LoyaltyErrorMessage {
  INSUFFICIENT_POINTS = 'Insufficient loyalty points to purchase this coupon',
  COUPON_NOT_FOUND = 'Coupon not found',
  COUPON_ALREADY_PURCHASED = 'You have already purchased this coupon',
  COUPON_ALREADY_USED = 'This coupon has already been used',
  INVALID_COUPON_CODE = 'Invalid coupon code',
  CUSTOMER_NOT_FOUND = 'Customer not found',
  UNAUTHORIZED = 'You are not authorized to perform this action'
}