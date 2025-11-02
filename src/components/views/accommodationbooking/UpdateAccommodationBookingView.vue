<template>
  <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
    <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Update Booking</h1>
        <p class="mt-2 text-gray-600">
          Modify your accommodation booking details
          <span v-if="bookingDetail" class="font-medium text-blue-600">
            ({{ bookingDetail.bookingId }})
          </span>
        </p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center py-12">
        <div class="text-center">
          <svg class="animate-spin h-12 w-12 text-blue-600 mx-auto mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p class="text-lg text-gray-600">Loading booking details...</p>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-6">
        <div class="flex items-center">
          <svg class="h-6 w-6 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <div>
            <h3 class="text-lg font-medium text-red-800">Error Loading Booking</h3>
            <p class="text-red-700 mt-1">{{ error }}</p>
          </div>
        </div>
        <div class="mt-4">
          <button 
            @click="handleRetry"
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
          <RouterLink 
            to="/bookings"
            class="ml-3 px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            Back to Bookings
          </RouterLink>
        </div>
      </div>

      <!-- Success State - Show BookingUpdateForm -->
      <div v-else-if="updateData">
        <BookingUpdateForm
          :update-data="updateData"
          :loading="updating"
          @submit="handleUpdateBooking"
          @back="handleBack"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useAccommodationBookingStore } from '@/components/stores/accommodationbooking/accommodationbooking.store'
import BookingUpdateForm from '@/components/accommodationbooking/BookingUpdateForm.vue'
import type { 
  UpdateAccommodationBookingDetail,
  UpdateAccommodationBookingRequest,
  AccommodationBookingDetailResponse
} from '@/components/interfaces/accommodationbooking.interface'
import { toast } from 'vue-sonner'

// Composables
const route = useRoute()
const router = useRouter()
const bookingStore = useAccommodationBookingStore()

// State
const loading = ref(false)
const updating = ref(false)
const error = ref<string | null>(null)
const bookingDetail = ref<AccommodationBookingDetailResponse | null>(null)
const updateData = ref<UpdateAccommodationBookingDetail | null>(null)

// Computed
const bookingId = computed(() => route.params.id as string)

// ✅ Fetch booking detail and transform to update format
const fetchBookingDetail = async () => {
  try {
    console.log('🚀 === FETCHING BOOKING DETAIL FOR UPDATE ===')
    loading.value = true
    error.value = null

    const id = bookingId.value
    console.log('🔍 Booking ID:', id)
    
    if (!id || id.trim() === '') {
      throw new Error('Booking ID is required')
    }

    // ✅ Use specific endpoint for update
    const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
    const apiUrl = `${apiBase}/bookings/update/${id}`
    
    console.log('📡 API URL:', apiUrl)

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })

    console.log('📡 Response status:', response.status)

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    console.log('📦 Booking detail response:', data)

    if (data.status !== 200 || !data.data) {
      throw new Error(`API returned status ${data.status}: ${data.message || 'Unknown error'}`)
    }

    const detail = data.data
    bookingDetail.value = detail

    // ✅ Transform to UpdateAccommodationBookingDetail format sesuai backend DTO
    const updateDataObj: UpdateAccommodationBookingDetail = {
      bookingId: detail.bookingId,
      propertyId: '', // ✅ Will be populated below
      roomTypeId: '', // ✅ Will be populated below
      roomId: '', // ✅ Will be populated below
      roomName: detail.roomName,
      checkIn: detail.checkInDate.split('T')[0], // ✅ Convert DateTime to Date
      checkOut: detail.checkOutDate.split('T')[0], // ✅ Convert DateTime to Date
      customerId: detail.customerId,
      customerName: detail.customerName,
      customerEmail: detail.customerEmail,
      customerPhone: detail.customerPhone,
      breakfast: detail.isBreakfast, // ✅ Backend uses 'isBreakfast'
      capacity: detail.capacity || 1,
      roomTypeCapacity: 2 // ✅ Default, will be updated when room types are fetched
    }

    console.log('✅ Transformed update data:', updateDataObj)
    updateData.value = updateDataObj

    // ✅ Fetch additional data needed for dropdowns
    await fetchAdditionalData()

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch booking details'
    error.value = message
    console.error('❌ Error fetching booking detail:', err)
    
    toast.error('Failed to Load Booking Details', {
      description: message
    })
  } finally {
    loading.value = false
  }
}

// ✅ Fetch additional data for dropdown population
const fetchAdditionalData = async () => {
  try {
    if (!updateData.value) return

    console.log('🔄 Fetching additional data for dropdowns...')

    // ✅ Fetch properties first
    await bookingStore.fetchAvailableProperties()
    
    // ✅ Find property by name matching
    const properties = bookingStore.availableProperties
    const matchingProperty = properties.find(p => 
      bookingDetail.value?.propertyName && 
      p.propertyName.toLowerCase().includes(bookingDetail.value.propertyName.toLowerCase())
    )

    if (matchingProperty) {
      updateData.value.propertyId = matchingProperty.propertyId
      console.log('✅ Found matching property:', matchingProperty.propertyId)
      
      // ✅ Fetch room types for this property
      await bookingStore.fetchRoomTypesByProperty(matchingProperty.propertyId)
      
      // ✅ Find room type by capacity or other criteria
      const roomTypes = bookingStore.availableRoomTypes
      const matchingRoomType = roomTypes.find(rt => 
        rt.capacity >= (updateData.value?.capacity || 1)
      )
      
      if (matchingRoomType) {
        updateData.value.roomTypeId = matchingRoomType.roomTypeId
        updateData.value.roomTypeCapacity = matchingRoomType.capacity
        console.log('✅ Found matching room type:', matchingRoomType.roomTypeId)
        
        // ✅ Generate room ID based on room name
        const roomName = updateData.value.roomName
        updateData.value.roomId = `${matchingProperty.propertyId}-${roomName}`
        
        console.log('✅ Generated room ID:', updateData.value.roomId)
      }
    }

    console.log('✅ Final update data:', updateData.value)

  } catch (err) {
    console.error('❌ Error fetching additional data:', err)
    // ✅ Don't throw error here, just log it
  }
}

// ✅ Handle booking update submission
const handleUpdateBooking = async (formData: UpdateAccommodationBookingRequest) => {
  try {
    console.log('🚀 === UPDATING BOOKING ===')
    updating.value = true

    console.log('📋 Update request data:', formData)

    // ✅ Call store update method
    const updatedBooking = await bookingStore.updateBooking(formData)
    console.log('✅ Booking updated successfully:', updatedBooking)

    // ✅ Success toast with navigation option
    toast.success('Booking Updated Successfully! ✨', {
      description: `${updatedBooking.propertyName} - ${updatedBooking.roomName} has been updated`,
      action: {
        label: 'View Booking',
        onClick: () => router.push(`/bookings/${updatedBooking.bookingId}`)
      }
    })

    // ✅ Navigate back to booking detail
    setTimeout(() => {
      router.push(`/bookings/${updatedBooking.bookingId}`)
    }, 1500)

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update booking'
    console.error('❌ Error updating booking:', err)

    toast.error('Failed to Update Booking', {
      description: message
    })
  } finally {
    updating.value = false
  }
}

// ✅ Handle back navigation
const handleBack = () => {
  router.back()
}

// ✅ Handle retry
const handleRetry = () => {
  fetchBookingDetail()
}

// ✅ Lifecycle
onMounted(() => {
  console.log('🎯 UpdateAccommodationBookingView mounted')
  console.log('📋 Route params:', route.params)
  fetchBookingDetail()
})
</script>