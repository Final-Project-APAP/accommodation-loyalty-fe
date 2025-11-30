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
          :loading="bookingStore.loading || billStore.isLoading"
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
import { useAccommodationBookingStore } from '@/stores/accommodationbooking/accommodationbooking.store'
import { useBillStore } from '@/stores/external/bill.store'
import BookingForm from '@/components/accommodationbooking/BookingForm.vue'
import { getAuthHeaders } from '@/utils/auth'
import type { 
  CreateAccommodationBookingRequest,
  CreateAccommodationBookingDetail
} from '@/interfaces/accommodationbooking.interface'
import type { CreateBillRequest } from '@/interfaces/external/bill.interface'

// Router
const route = useRoute()
const router = useRouter()

// Stores
const bookingStore = useAccommodationBookingStore()
const billStore = useBillStore()

// State
const roomDetail = ref<CreateAccommodationBookingDetail | null>(null)
const roomPrice = ref<number>(0)  // ✅ NEW: Store room price locally
const loading = ref(false)
const error = ref<string | null>(null)

// ✅ FIXED: Calculate total price dengan roomPrice lokal
const calculateTotalPrice = (bookingData: CreateAccommodationBookingRequest): number => {
  try {
    console.log('💰 Calculating total price...')
    console.log('📊 roomPrice ref:', roomPrice.value)
    
    // ✅ Use local roomPrice instead of searching in bookingStore
    const price = roomPrice.value
    
    if (!price || price <= 0) {
      console.warn('⚠️ Room price not available, using 0')
      return 0
    }

    // Calculate nights
    const checkInDate = new Date(bookingData.checkIn)
    const checkOutDate = new Date(bookingData.checkOut)
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24))
    
    console.log('💰 Price calculation:', {
      roomPrice: price,
      nights,
      roomSubtotal: price * nights
    })

    // Room cost
    let totalPrice = price * nights

    // Add breakfast cost jika dipilih (50,000 per malam)
    if (bookingData.breakfast) {
      const breakfastCost = 50000 * nights
      console.log('🍳 Breakfast cost:', breakfastCost)
      totalPrice += breakfastCost
    }

    console.log('💰 Final total price:', totalPrice)
    return totalPrice

  } catch (err) {
    console.error('❌ Error calculating total price:', err)
    return 0
  }
}

// ✅ Create bill dengan booking data
const createBillForBooking = async (
  bookingData: CreateAccommodationBookingRequest,
  bookingId: string,
  totalPrice: number
): Promise<{ billId: string; status: string }> => {
  try {
    console.log('💳 === CREATING BILL FOR BOOKING ===')
    console.log('💵 Total price to charge:', totalPrice)
    
    // ✅ Validation: Ensure totalPrice > 0
    if (totalPrice <= 0) {
      throw new Error('Total price must be greater than 0')
    }
    
    const billData: CreateBillRequest = {
      customerId: bookingData.customerId,
      serviceName: 'accommodation',
      serviceReferenceId: bookingId,
      amount: totalPrice,
      description: 'bill accommodation'
    }

    console.log('📤 Bill data to create:', billData)

    const result = await billStore.createBill(billData)
    
    console.log('✅ Bill created successfully:', result)
    return result

  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to create bill'
    console.error('❌ Error creating bill:', err)
    throw new Error(`Bill creation failed: ${errorMsg}`)
  }
}

// ✅ Handle booking creation + bill creation
const handleCreateBooking = async (bookingData: CreateAccommodationBookingRequest) => {
  try {
    console.log('🚀 === STARTING BOOKING & BILL CREATION ===')
    console.log('📋 Booking data:', bookingData)
    console.log('💵 Room price:', roomPrice.value)
    
    // Step 1: Create booking
    console.log('📝 Step 1: Creating booking...')
    const bookingResult = await bookingStore.createBooking(bookingData)
    const bookingId = bookingResult.bookingId
    
    console.log('✅ Booking created successfully!')
    console.log('🆔 Booking ID:', bookingId)

    // Step 2: Calculate total price
    console.log('💰 Step 2: Calculating total price...')
    const totalPrice = calculateTotalPrice(bookingData)
    console.log('💰 Total price calculated:', totalPrice)

    // ✅ Validation before bill creation
    if (totalPrice <= 0) {
      throw new Error('Cannot create bill: Total price must be greater than 0. Please check room price and dates.')
    }

    // Step 3: Create bill
    console.log('💳 Step 3: Creating bill for booking...')
    const billResult = await createBillForBooking(bookingData, bookingId, totalPrice)
    console.log('✅ Bill created successfully!')
    console.log('🆔 Bill ID:', billResult.billId)
    console.log('📊 Bill status:', billResult.status)

    // Step 4: Navigate to booking detail
    console.log('🚀 Step 4: Navigating to booking detail page...')
    router.push({
      path: `/bookings/${bookingId}`,
      query: { billId: billResult.billId }
    })

    console.log('✅ === BOOKING & BILL CREATION COMPLETE ===')
    
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'
    console.error('❌ Error in booking creation flow:', error)
    alert(`❌ Error: ${errorMsg}\n\nPlease try again or contact support.`)
  }
}

// ✅ Fetch room detail dengan price dari property detail
const fetchRoomDetail = async () => {
  try {
    console.log('🚀 === STARTING FETCH ROOM DETAIL ===')
    loading.value = true
    error.value = null
    roomDetail.value = null
    roomPrice.value = 0  // ✅ Reset price

    const roomId = extractedRoomId.value
    console.log('🔍 Room ID to fetch:', roomId)
    
    if (!roomId || roomId.trim() === '') {
      throw new Error(`Room ID is missing or empty. Current value: "${roomId}"`)
    }

    const apiBase = import.meta.env.VITE_API_URL
    console.log('🔧 API Base URL:', apiBase)

    const apiUrl = `${apiBase}/bookings/create/${roomId}`
    console.log('📡 API URL:', apiUrl)
    
    const headers = getAuthHeaders()

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers
    })

    console.log(`📡 Response status:`, response.status)

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    console.log('📦 Raw API response:', data)

    if (data.status !== 200 || !data.data) {
      throw new Error(`API returned status ${data.status}: ${data.message || 'Unknown error'}`)
    }

    const responseData = data.data
    console.log('📦 Response data object:', responseData)

    // ✅ NEW: If room price not in response, fetch from property detail
    let price = responseData.roomPrice || 0
    
    if (price <= 0 && responseData.propertyId && responseData.roomTypeId) {
      console.log('💰 Room price not in API response, fetching from property detail...')
      console.log('🏢 Property ID:', responseData.propertyId)
      console.log('🛏️ Room Type ID:', responseData.roomTypeId)
      
      try {
        // Fetch property detail to get room type price
        const propertyUrl = `${apiBase}/property/${responseData.propertyId}`
        console.log('📡 Property Detail URL:', propertyUrl)
        
        const propertyResponse = await fetch(propertyUrl, {
          method: 'GET',
          headers
        })

        if (propertyResponse.ok) {
          const propertyData = await propertyResponse.json()
          console.log('📦 Property detail response:', propertyData)

          if (propertyData.data?.roomTypes && Array.isArray(propertyData.data.roomTypes)) {
            // ✅ Find room type by ID and get price
            const foundRoomType = propertyData.data.roomTypes.find(
              (rt: any) => rt.roomTypeId === responseData.roomTypeId
            )

            if (foundRoomType && foundRoomType.price) {
              price = foundRoomType.price
              console.log('✅ Room price extracted from property detail:', price)
            } else {
              console.warn('⚠️ Room type not found or price missing')
            }
          } else {
            console.warn('⚠️ No room types in property detail')
          }
        } else {
          console.warn('⚠️ Failed to fetch property detail:', propertyResponse.status)
        }
      } catch (fetchErr) {
        console.error('❌ Error fetching property detail for price:', fetchErr)
        // Continue anyway, will show error in booking form
      }
    } else if (price > 0) {
      console.log('💰 Room price found in API response:', price)
    }

    // Set room price
    roomPrice.value = price
    console.log('💰 Final room price set:', roomPrice.value)

    const roomDetailObj: CreateAccommodationBookingDetail = {
      roomId: responseData.roomId || roomId,
      propertyId: responseData.propertyId,
      roomTypeId: responseData.roomTypeId,
      roomName: responseData.roomName,
      roomTypeCapacity: responseData.roomTypeCapacity || 2
    }

    console.log('✅ Created room detail object:', roomDetailObj)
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

const handleBack = () => {
  router.back()
}

// Room ID extraction
const extractedRoomId = computed(() => {
  const fullPath = route.path
  console.log('🔍 Full route path:', fullPath)
  
  const pathParts = fullPath.split('/')
  const roomId = pathParts[pathParts.length - 1]
  
  console.log('🔍 Path parts:', pathParts)
  console.log('🔍 Extracted room ID:', roomId)
  
  return roomId || ''
})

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