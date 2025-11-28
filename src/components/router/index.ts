import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/components/stores/auth.store'

// Property Views
import PropertyView from '@/components/views/property/PropertyView.vue'
import CreatePropertyView from '@/components/views/property/CreatePropertyView.vue'
import DetailPropertyView from '@/components/views/property/DetailPropertyView.vue'
import UpdatePropertyView from '@/components/views/property/UpdatePropertyView.vue'
import AddRoomTypeView from '@/components/views/roomtype/AddRoomTypeView.vue'
import HomeView from '@/components/views/HomeView.vue'

// Accommodation Booking Views
import AccommodationBookingView from '@/components/views/accommodationbooking/AccommodationBookingView.vue'
import CreateAccommodationBookingView from '@/components/views/accommodationbooking/CreateAccommodationBookingView.vue'
import DetailAccommodationBookingView from '@/components/views/accommodationbooking/DetailAccommodationBookingView.vue'
import UpdateAccommodationBookingView from '@/components/views/accommodationbooking/UpdateAccommodationBookingView.vue'
import CreateAccommodationBookingFromRoomView from '../views/accommodationbooking/CreateAccommodationBookingFromRoomView.vue'
import StatisticChartView from '../views/statistic/StatisticChartView.vue'

// ✅ Review Views
import ReviewPropertyListView from '@/components/views/review/ReviewPropertyListView.vue'
import ReviewCustomerView from '@/components/views/review/ReviewCustomerView.vue'
import ReviewDetailsView from '@/components/views/review/ReviewDetailsView.vue'
import CreateReviewView from '@/components/views/review/CreateReviewView.vue'

import LoginView from '@/components/views/auth/LoginView.vue'
import AccesDeniedView from '../views/error/AccesDeniedView.vue'

// Coupon Views
import CouponView from '@/components/views/coupon/CouponView.vue'
import CreateCouponView from '@/components/views/coupon/CreateCouponView.vue'
import DetailCouponView from '@/components/views/coupon/DetailCouponView.vue'
import UpdateCouponView from '@/components/views/coupon/UpdateCouponView.vue'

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
  component: () => import('@/components/views/coupon/PurchasedCouponView.vue'),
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