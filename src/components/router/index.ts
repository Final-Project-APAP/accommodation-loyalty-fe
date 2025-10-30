import { createRouter, createWebHistory } from 'vue-router'

// Property Views
import PropertyView from '@/components/views/property/PropertyView.vue'
import CreatePropertyView from '@/components/views/property/CreatePropertyView.vue'
import DetailPropertyView from '@/components/views/property/DetailPropertyView.vue'
import UpdatePropertyView from '@/components/views/property/UpdatePropertyView.vue'
import AddRoomTypeView from '@/components/views/property/AddRoomTypeView.vue'

// Accommodation Booking Views
import AccommodationBookingView from '@/components/views/accommodationbooking/AccommodationBookingView.vue'
import CreateAccommodationBookingView from '@/components/views/accommodationbooking/CreateAccommodationBookingView.vue'
import DetailAccommodationBookingView from '@/components/views/accommodationbooking/DetailAccommodationBookingView.vue'
import UpdateAccommodationBookingView from '@/components/views/accommodationbooking/UpdateAccommodationBookingView.vue'

const routes = [
  // Home/Main Route
  {
    path: '/',
    name: 'Home',
    redirect: '/properties'
  },

  // ==================== PROPERTY ROUTES ====================
  // GET /api/properties - Read all properties
  {
    path: '/properties',
    name: 'PropertyList',
    component: PropertyView
  },

  // GET /api/properties/create - Show create form
  {
    path: '/properties/create',
    name: 'CreateProperty',
    component: CreatePropertyView
  },

  // POST /api/properties - Create property (handled in CreatePropertyView)

  // GET /api/properties/{propertyId} - Read property detail
  {
    path: '/properties/:propertyId',
    name: 'PropertyDetail',
    component: DetailPropertyView,
    props: true
  },

  // GET /api/properties/{propertyId}/update - Show update form
  {
    path: '/properties/:propertyId/update',
    name: 'UpdateProperty',
    component: UpdatePropertyView,
    props: true
  },

  // PUT /api/properties/{propertyId} - Update property (handled in UpdatePropertyView)

  // GET /api/properties/{propertyId}/add-room-types - Show add room type form
  {
    path: '/properties/:propertyId/add-room-types',
    name: 'AddRoomType',
    component: AddRoomTypeView,
    props: true
  },

  // POST /api/properties/{propertyId}/room-types - Add room types (handled in AddRoomTypeView)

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

  // POST /api/bookings - Create booking (handled in CreateAccommodationBookingView)

  // GET /api/bookings/{bookingId} - Read booking detail
  {
    path: '/bookings/:bookingId',
    name: 'BookingDetail',
    component: DetailAccommodationBookingView,
    props: true
  },

  // GET /api/bookings/{bookingId}/update - Show update booking form
  {
    path: '/bookings/:bookingId/update',
    name: 'UpdateBooking',
    component: UpdateAccommodationBookingView,
    props: true
  },

  // PUT /api/bookings/{bookingId} - Update booking (handled in UpdateAccommodationBookingView)

  // ==================== NESTED ROUTES FOR PROPERTY BOOKINGS ====================
  // GET /api/properties/{propertyId}/bookings - Bookings for specific property
  {
    path: '/properties/:propertyId/bookings',
    name: 'PropertyBookings',
    component: AccommodationBookingView,
    props: (route: any) => ({ propertyId: route.params.propertyId })
  },

  // GET /api/properties/{propertyId}/bookings/create - Create booking for specific property
  {
    path: '/properties/:propertyId/bookings/create',
    name: 'CreatePropertyBooking',
    component: CreateAccommodationBookingView,
    props: (route: any) => ({ propertyId: route.params.propertyId })
  },

  // ==================== STATUS ACTIONS (handled via API calls) ====================
  // POST /api/bookings/status/pay - Pay booking
  // POST /api/bookings/status/cancel - Cancel booking  
  // POST /api/bookings/status/refund - Refund booking
  // These are API calls, no separate routes needed

  // ==================== ROOM & ROOM TYPE ROUTES (if needed later) ====================
  // These can be added when you create views for rooms and room types
  
  // ==================== 404 ROUTE ====================
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    redirect: '/properties'
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Navigation Guards (optional)
router.beforeEach((to, from, next) => {
  // Add authentication checks here if needed
  // For now, allow all routes
  next()
})

export default router