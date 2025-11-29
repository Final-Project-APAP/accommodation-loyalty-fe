import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'

// Property Views
import PropertyView from '../views/property/PropertyView.vue'
import CreatePropertyView from '../views/property/CreatePropertyView.vue'
import DetailPropertyView from '../views/property/DetailPropertyView.vue'
import UpdatePropertyView from '../views/property/UpdatePropertyView.vue'
import AddRoomTypeView from '../views/roomtype/AddRoomTypeView.vue'
import HomeView from '../views/HomeView.vue'

// Accommodation Booking Views
import AccommodationBookingView from '../views/accommodationbooking/AccommodationBookingView.vue'
import CreateAccommodationBookingView from '../views/accommodationbooking/CreateAccommodationBookingView.vue'
import DetailAccommodationBookingView from '../views/accommodationbooking/DetailAccommodationBookingView.vue'
import UpdateAccommodationBookingView from '../views/accommodationbooking/UpdateAccommodationBookingView.vue'
import CreateAccommodationBookingFromRoomView from '@/views/accommodationbooking/CreateAccommodationBookingFromRoomView.vue'
import StatisticChartView from '@/views/statistic/StatisticChartView.vue'

// ✅ Review Views
import ReviewPropertyListView from '../views/review/ReviewPropertyListView.vue'
import ReviewCustomerView from '../views/review/ReviewCustomerView.vue'
import ReviewDetailsView from '../views/review/ReviewDetailsView.vue'
import CreateReviewView from '../views/review/CreateReviewView.vue'

import LoginView from '../views/auth/LoginView.vue'
import AccesDeniedView from '@/views/error/AccesDeniedView.vue'
import AuthCallbackView from '@/views/auth/AuthCallbackView.vue'

// Coupon Views
import CouponView from '../views/coupon/CouponView.vue'
import CreateCouponView from '../views/coupon/CreateCouponView.vue'
import DetailCouponView from '../views/coupon/DetailCouponView.vue'
import UpdateCouponView from '../views/coupon/UpdateCouponView.vue'

const routes: RouteRecordRaw[] = [
  // Home/Main Route
{
    path: '/login',
    name: 'Login',
    component: LoginView,
    meta: { requiresAuth: false, public: true }
  },
  {
    path: '/',
    name: 'Home',
    component: HomeView,
    meta: { requiresAuth: false }
  },
  {
    path: '/auth-callback',
    name: 'AuthCallback',
    component: AuthCallbackView,
    meta: { requiresAuth: false, public: true }
  },

  // =====================================================
  // ✅ PROPERTY ROUTES - Backend: ACCOMMODATION_OWNER, SUPERADMIN
  // =====================================================
  {
    path: '/property',
    name: 'PropertyList',
    component: PropertyView,
    // ✅ Backend: hasAnyRole("ACCOMMODATION_OWNER", "SUPERADMIN", "CUSTOMER")
    meta: { requiresAuth: true, role: ['ACCOMMODATION_OWNER', 'SUPERADMIN', 'CUSTOMER'] }
  },
  {
    path: '/property/create',
    name: 'CreateProperty',
    component: CreatePropertyView,
    // ✅ Backend: hasAnyRole("ACCOMMODATION_OWNER", "SUPERADMIN")
    meta: { requiresAuth: true, role: ['ACCOMMODATION_OWNER', 'SUPERADMIN'] }
  },
  {
    path: '/property/:id',
    name: 'PropertyDetail',
    component: DetailPropertyView,
    // ✅ Backend: hasAnyRole("ACCOMMODATION_OWNER", "SUPERADMIN", "CUSTOMER")
    meta: { requiresAuth: true, role: ['ACCOMMODATION_OWNER', 'SUPERADMIN', 'CUSTOMER'] }
  },
  {
    path: '/property/update/:id',
    name: 'UpdateProperty',
    component: UpdatePropertyView,
    // ✅ Backend: hasAnyRole("ACCOMMODATION_OWNER", "SUPERADMIN")
    meta: { requiresAuth: true, role: ['ACCOMMODATION_OWNER', 'SUPERADMIN'] }
  },
  {
    path: '/property/updateroom/:propertyId',
    name: 'AddRoomType',
    component: AddRoomTypeView,
    // ✅ Backend: hasAnyRole("ACCOMMODATION_OWNER", "SUPERADMIN")
    meta: { requiresAuth: true, role: ['ACCOMMODATION_OWNER', 'SUPERADMIN'] }
  },

  // =====================================================
  // ✅ BOOKING ROUTES - Backend: CUSTOMER (create/update), All (GET)
  // =====================================================
  {
    path: '/bookings',
    name: 'BookingList',
    component: AccommodationBookingView,
    // ✅ Backend: hasAnyRole("ACCOMMODATION_OWNER", "SUPERADMIN", "CUSTOMER")
    meta: { requiresAuth: true, role: ['ACCOMMODATION_OWNER', 'SUPERADMIN', 'CUSTOMER'] }
  },
  {
    path: '/bookings/create',
    name: 'CreateBooking',
    component: CreateAccommodationBookingView,
    // ✅ Backend: hasRole("CUSTOMER")
    meta: { requiresAuth: true, role: ['CUSTOMER'] }
  },
  {
    path: '/bookings/create/:id',
    name: 'CreateBookingFromRoom',
    component: CreateAccommodationBookingFromRoomView,
    // ✅ Backend: hasRole("CUSTOMER")
    meta: { requiresAuth: true, role: ['CUSTOMER'] }
  },
  {
    path: '/bookings/:id',
    name: 'BookingDetail',
    component: DetailAccommodationBookingView,
    // ✅ Backend: hasAnyRole("ACCOMMODATION_OWNER", "SUPERADMIN", "CUSTOMER")
    meta: { requiresAuth: true, role: ['ACCOMMODATION_OWNER', 'SUPERADMIN', 'CUSTOMER'] }
  },
  {
    path: '/bookings/update/:id',
    name: 'UpdateBooking',
    component: UpdateAccommodationBookingView,
    // ✅ Backend: hasRole("CUSTOMER")
    meta: { requiresAuth: true, role: ['CUSTOMER'] }
  },

  // =====================================================
  // ✅ REVIEW ROUTES - Backend: CUSTOMER (create), All (GET)
  // =====================================================
  {
    path: '/reviews/create',
    name: 'CreateReview',
    component: CreateReviewView,
    // ✅ Backend: hasRole("CUSTOMER")
    meta: { requiresAuth: true, role: ['CUSTOMER'] }
  },
  {
    path: '/reviews/property/:id',
    name: 'ReviewPropertyList',
    component: ReviewPropertyListView,
    // ✅ Backend: hasAnyRole("ACCOMMODATION_OWNER", "SUPERADMIN", "CUSTOMER")
    meta: { requiresAuth: true, role: ['ACCOMMODATION_OWNER', 'SUPERADMIN', 'CUSTOMER'] }
  },
  {
    path: '/reviews/customer',
    name: 'ReviewCustomer',
    component: ReviewCustomerView,
    // ✅ Backend: hasAnyRole("ACCOMMODATION_OWNER", "SUPERADMIN", "CUSTOMER")
    meta: { requiresAuth: true, role: ['SUPERADMIN', 'CUSTOMER'] }
  },
  {
    path: '/reviews/:reviewId',
    name: 'ReviewDetails',
    component: ReviewDetailsView,
    // ✅ Backend: hasAnyRole("ACCOMMODATION_OWNER", "SUPERADMIN", "CUSTOMER")
    meta: { requiresAuth: true, role: ['ACCOMMODATION_OWNER', 'SUPERADMIN', 'CUSTOMER'] }
  },

  // =====================================================
  // ✅ STATISTICS ROUTES - Backend: ACCOMMODATION_OWNER, SUPERADMIN
  // =====================================================
  {
    path: '/chart',
    name: 'StatisticChart',
    component: StatisticChartView,
    // ✅ Backend: ACCOMMODATION_OWNER, SUPERADMIN only (tidak di WebSecurityConfig, tapi logical)
    meta: { requiresAuth: true, role: ['ACCOMMODATION_OWNER', 'SUPERADMIN'] }
  },

  // =====================================================
  // ✅ COUPON ROUTES - Backend: CUSTOMER (purchase/use), SUPERADMIN (create/update)
  // =====================================================
  {
    path: '/coupon',
    name: 'CouponList',
    component: CouponView,
    // ✅ Backend: hasAnyRole("CUSTOMER", "SUPERADMIN")
    meta: { requiresAuth: true, role: ['CUSTOMER', 'SUPERADMIN'] }
  },
  {
    path: '/coupon/create',
    name: 'CreateCoupon',
    component: CreateCouponView,
    // ✅ Backend: hasRole("SUPERADMIN")
    meta: { requiresAuth: true, role: ['SUPERADMIN'] }
  },
  {
    path: '/coupon/edit/:couponId',
    name: 'EditCoupon',
    component: UpdateCouponView,
    // ✅ Backend: hasRole("SUPERADMIN")
    meta: { requiresAuth: true, role: ['SUPERADMIN'] }
  },
  {
  path: '/coupon/purchased',
  name: 'PurchasedCoupons',
  component: () => import('../views/coupon/PurchasedCouponView.vue'),
  meta: { 
    requiresAuth: true, 
    role: ['CUSTOMER'] 
    }
  },
  {
    path: '/coupon/:couponId',
    name: 'CouponDetail',
    component: DetailCouponView,
    // ✅ Backend: hasAnyRole("CUSTOMER", "SUPERADMIN")
    meta: { requiresAuth: true, role: ['CUSTOMER', 'SUPERADMIN'] }
  },

  // =====================================================
  // ✅ LOYALTY ROUTES (jika ada)
  // =====================================================
  // GET: /api/loyalty/purchased-coupons/** -> CUSTOMER
  // GET: /api/loyalty/points/** -> CUSTOMER
  // POST: /api/loyalty/coupons/create -> SUPERADMIN
  // POST: /api/loyalty/coupons/update -> SUPERADMIN
  // POST: /api/loyalty/coupons/purchase -> CUSTOMER
  // GET: /api/loyalty/coupons -> CUSTOMER, SUPERADMIN

  // 404
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: AccesDeniedView,
    meta: { requiresAuth: false }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Navigation Guards
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  const requiresAuth = to.meta.requiresAuth as boolean
  const requiredRoles = to.meta.role as string[] | undefined
  
  console.log(`   Requires Auth: ${requiresAuth}`)
  console.log(`   Required Roles: ${requiredRoles?.join(', ') || 'any'}`)
  console.log(`   User Role: ${authStore.user?.role || 'not logged in'}`)
  
  // 1. Jika route memerlukan auth tapi belum login
  if (requiresAuth && !authStore.isAuthenticated) {
    console.warn('⚠️ Access denied: Not authenticated')
    return next({
      name: 'Login',
      query: { redirect: to.fullPath }
    })
  }
  
  // 2. Jika ada role requirement dan sudah login
  if (requiredRoles && authStore.isAuthenticated) {
    const userRole = authStore.user?.role
    
    if (!requiredRoles.includes(userRole as string)) {
      console.warn(`⚠️ Access denied: Required roles [${requiredRoles.join(', ')}], but user role is ${userRole}`)
      return next({
        name: 'AccessDenied',
        query: { attempted: to.fullPath, requiredRoles: requiredRoles.join(',') }
      })
    }
  }
  
  // 3. Jika sudah login tapi akses public routes
  if (authStore.isAuthenticated && to.meta.public) {
    console.log('ℹ️ Already authenticated, redirecting to home')
    return next({ name: 'Home' })
  }
  
  console.log('✅ Access granted')
  next()
})

export default router