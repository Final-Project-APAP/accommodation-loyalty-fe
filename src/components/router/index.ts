import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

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

const routes: RouteRecordRaw[] = [
  // Home/Main Route
  {
    path: '/',
    name: 'Home',
    component: HomeView
  },

  // ==================== PROPERTY ROUTES ====================
  // GET /api/property - Read all properties
  {
    path: '/property',
    name: 'PropertyList',
    component: PropertyView
  },

  // GET /api/property/create - Show create form (tidak ada endpoint ini di backend)
  {
    path: '/property/create',
    name: 'CreateProperty',
    component: CreatePropertyView
  },

  // POST /api/property/create - Create property (handled in CreatePropertyView)

  // GET /api/property/{id} - Read property detail
  {
    path: '/property/:id',
    name: 'PropertyDetail',
    component: DetailPropertyView,
    props: true
  },

  // GET /api/property/update/{id} - Show update form
  {
    path: '/property/update/:id',
    name: 'UpdateProperty',
    component: UpdatePropertyView,
    props: true
  },

  // PUT /api/property/update - Update property (handled in UpdatePropertyView)

  // GET /api/property/updateroom/{propertyId} - Show add room type form
  {
    path: '/property/updateroom/:propertyId',
    name: 'AddRoomType',
    component: AddRoomTypeView,
    props: true
  },

  // POST /api/property/updateroom - Add room types (handled in AddRoomTypeView)

  // ==================== ACCOMMODATION BOOKING ROUTES ====================
  // GET /api/bookings - Read all bookings
  {
    path: '/bookings',
    name: 'BookingList',
    component: AccommodationBookingView
  },

  // GET /api/bookings/create - Show create booking form
  {
    path: '/bookings/create',
    name: 'CreateBooking',
    component: CreateAccommodationBookingView
  },

  // POST /api/bookings/create - Create booking (handled in CreateAccommodationBookingView)

  // GET /api/bookings/create/{id} - Show create booking form with room detail
  {
    path: '/bookings/create/:id',
    name: 'CreateBookingFromRoom',
    component: CreateAccommodationBookingFromRoomView,
    props: true
  },

  // GET /api/bookings/{id} - Read booking detail
  {
    path: '/bookings/:id',
    name: 'BookingDetail',
    component: DetailAccommodationBookingView,
    props: true
  },

  // GET /api/bookings/update/{id} - Show update booking form
  {
    path: '/bookings/update/:id',
    name: 'UpdateBooking',
    component: UpdateAccommodationBookingView,
    props: true
  },

  {
    path: '/chart',
    name: 'StatisticChart',
    component: StatisticChartView,
    props: true
  },

  // PUT /api/bookings/update - Update booking (handled in UpdateAccommodationBookingView)

  // ==================== ADDITIONAL BOOKING ENDPOINTS ====================
  // GET /api/bookings/roomtypes/{propertyId} - Get room types by property (API call only)
  // GET /api/bookings/rooms/{roomTypeId} - Get available rooms (API call only)

  // ==================== STATUS ACTIONS (API calls only) ====================
  // POST /api/bookings/status/pay - Pay booking
  // POST /api/bookings/status/cancel - Cancel booking  
  // POST /api/bookings/status/refund - Refund booking
  // POST /api/bookings/admin/process-status - Manual trigger for status processing

  // ==================== MAINTENANCE ROUTES ====================
  // POST /api/property/maintenance/add - Add room maintenance (API call only)

  // ==================== 404 ROUTE ====================
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/property'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Navigation Guards
router.beforeEach((to, from, next) => {
  // Add authentication checks here if needed
  next()
})

export default router