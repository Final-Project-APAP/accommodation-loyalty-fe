<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <BookingForm
        :loading="bookingStore.loading"
        @submit="handleCreateBooking"
        @back="handleBack"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAccommodationBookingStore } from '@/components/stores/accommodationbooking/accommodationbooking.store'
import BookingForm from '@/components/accommodationbooking/BookingForm.vue'
import type { CreateAccommodationBookingRequest } from '@/components/interfaces/accommodationbooking.interface'

// Router
const router = useRouter()

// Store
const bookingStore = useAccommodationBookingStore()

// Methods
const handleCreateBooking = async (bookingData: CreateAccommodationBookingRequest) => {
  try {
    console.log('🚀 Creating booking with data:', bookingData)
    
    const result = await bookingStore.createBooking(bookingData)
    console.log('✅ Booking created successfully:', result)
    
    // Redirect to booking detail
    router.push(`/bookings/${result.bookingId}`)
    
  } catch (error) {
    console.error('❌ Failed to create booking:', error)
    // Error is handled by the store with toast
  }
}

const handleBack = () => {
  router.push('/bookings')
}
</script>