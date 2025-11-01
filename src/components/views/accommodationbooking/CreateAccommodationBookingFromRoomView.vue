<template>
  <div class="min-h-screen bg-gray-50">
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span class="ml-4 text-lg text-gray-600">Loading room details for: {{ extractedRoomId }}</span>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-center">
          <svg class="w-6 h-6 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
          </svg>
          <div>
            <h3 class="text-red-800 font-medium">Error Loading Room Details</h3>
            <p class="text-red-700 mt-1">{{ error }}</p>
          </div>
        </div>
        
        <div class="flex gap-3 mt-4">
          <button 
            @click="fetchRoomDetail" 
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
          <button 
            @click="handleBack" 
            class="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>

      <!-- Success State - Show Form -->
      <div v-else-if="roomDetail">
        <BookingForm
          :pre-filled-data="roomDetail"
          :loading="bookingStore.loading"
          @submit="handleCreateBooking"
          @back="handleBack"
        />
      </div>

      <!-- Fallback State -->
      <div v-else class="text-center py-20">
        <p class="text-gray-500">Initializing for room: {{ extractedRoomId }}</p>
        <button 
          @click="fetchRoomDetail"
          class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Load Room Details
        </button>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAccommodationBookingStore } from '@/components/stores/accommodationbooking/accommodationbooking.store'
import BookingForm from '@/components/accommodationbooking/BookingForm.vue'
import type { 
  CreateAccommodationBookingRequest,
  CreateAccommodationBookingDetail
} from '@/components/interfaces/accommodationbooking.interface'

// Router
const route = useRoute()
const router = useRouter()

// Store
const bookingStore = useAccommodationBookingStore()

// State
const roomDetail = ref<CreateAccommodationBookingDetail | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

// ✅ Better room ID extraction with multiple fallbacks
const extractedRoomId = computed(() => {
  const fullPath = route.path
  console.log('🔍 Full route path:', fullPath)
  
  const pathParts = fullPath.split('/')
  const roomId = pathParts[pathParts.length - 1] // Ambil part terakhir
  
  console.log('🔍 Path parts:', pathParts)
  console.log('🔍 Extracted room ID:', roomId)
  
  return roomId || ''
})

// ✅ Enhanced fetch dengan better API URL handling dan error checking
const fetchRoomDetail = async () => {
  try {
    console.log('🚀 === STARTING FETCH ROOM DETAIL ===')
    loading.value = true
    error.value = null
    roomDetail.value = null

    const roomId = extractedRoomId.value
    console.log('🔍 Room ID to fetch:', roomId)
    
    if (!roomId || roomId.trim() === '') {
      throw new Error(`Room ID is missing or empty. Current value: "${roomId}"`)
    }

    const apiBase = import.meta.env.VITE_API_URL
    console.log('🔧 API Base URL:', apiBase)

    // ✅ Correct API endpoint
    const apiUrl = `${apiBase}/bookings/create/${roomId}`
    console.log('📡 API URL:', apiUrl)
    
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })

    console.log(`📡 Response status:`, response.status)

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    console.log('📦 Raw API response:', data)

    // ✅ Validate response structure
    if (data.status !== 200 || !data.data) {
      throw new Error(`API returned status ${data.status}: ${data.message || 'Unknown error'}`)
    }

    const responseData = data.data
    console.log('📦 Response data object:', responseData)

    // ✅ Create room detail object dengan semua field required
    const roomDetailObj: CreateAccommodationBookingDetail = {
      roomId: responseData.roomId || roomId, // ✅ Fallback ke extracted roomId
      propertyId: responseData.propertyId,
      roomTypeId: responseData.roomTypeId,
      roomName: responseData.roomName,
      roomTypeCapacity: responseData.roomTypeCapacity || 2
    }

    console.log('✅ Created room detail object:', roomDetailObj)
    
    // ✅ Set reactive data
    roomDetail.value = roomDetailObj
    
    console.log('✅ Room detail set successfully!')

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error occurred'
    error.value = message
    console.error('❌ Fetch room detail failed:', err)
  } finally {
    loading.value = false
  }
}

const handleCreateBooking = async (bookingData: CreateAccommodationBookingRequest) => {
  try {
    console.log('🚀 Creating booking with data:', bookingData)
    
    const result = await bookingStore.createBooking(bookingData)
    console.log('✅ Booking created successfully:', result)
    
    router.push(`/bookings/${result.bookingId}`)
    
  } catch (error) {
    console.error('❌ Failed to create booking:', error)
  }
}

const handleBack = () => {
  router.back()
}

// ✅ Component lifecycle
onMounted(async () => {
  console.log('🎯 === COMPONENT MOUNTED ===')
  console.log('📍 Route details:', {
    fullPath: route.fullPath,
    params: route.params,
    query: route.query,
    name: route.name
  })
  
  const roomId = extractedRoomId.value
  console.log('🎯 Extracted room ID on mount:', roomId)
  
  if (roomId) {
    console.log('✅ Room ID found, starting fetch...')
    await fetchRoomDetail()
  } else {
    console.error('❌ No room ID found on mount!')
    error.value = 'Room ID not found in URL. Please navigate from a property detail page.'
  }
})
</script>