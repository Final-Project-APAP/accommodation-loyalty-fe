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
import { useAccommodationBookingStore } from '@/stores/accommodationbooking/accommodationbooking.store'
import BookingUpdateForm from '@/components/accommodationbooking/BookingUpdateForm.vue'
import type { 
  UpdateAccommodationBookingDetail,
  UpdateAccommodationBookingRequest,
  AccommodationBookingDetailResponse
} from '@/interfaces/accommodationbooking.interface'
import { toast } from 'vue-sonner'
import { useBillStore } from '@/stores/external/bill.store'
import type { UpdateBillRequest } from '@/interfaces/external/bill.interface'
import { getAuthHeaders } from '@/utils/auth'

// Composables
const route = useRoute()
const router = useRouter()
const bookingStore = useAccommodationBookingStore()
const billStore = useBillStore()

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

    // ✅ FIX: Add getAuthHeaders() to include JWT token
    const headers = getAuthHeaders()
    console.log('🔐 Headers:', {
      'Content-Type': headers['Content-Type'],
      'Authorization': headers['Authorization'] ? '✅ Present' : '❌ Missing'
    })

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers  // ✅ NOW include auth headers with JWT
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
      breakfast: detail.breakfast, 
      capacity: detail.capacity,
      roomTypeCapacity: 2 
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
    if (!updateData.value || !bookingDetail.value) return

    console.log('🔄 Fetching additional data for dropdowns...')

    // ✅ Step 1: Fetch properties
    await bookingStore.fetchAvailableProperties()
    
    const properties = bookingStore.availableProperties
    const matchingProperty = properties.find(p => 
      bookingDetail.value?.propertyName && 
      p.propertyName.toLowerCase().includes(bookingDetail.value.propertyName.toLowerCase())
    )

    if (matchingProperty) {
      updateData.value.propertyId = matchingProperty.propertyId
      console.log('✅ Found matching property:', matchingProperty.propertyId)
      
      // ✅ Step 2: Fetch room types for this property
      await bookingStore.fetchRoomTypesByProperty(matchingProperty.propertyId)
      
      const roomTypes = bookingStore.availableRoomTypes
      const matchingRoomType = roomTypes.find(rt => 
        rt.capacity >= (updateData.value?.capacity || 1)
      )
      
      if (matchingRoomType) {
        updateData.value.roomTypeId = matchingRoomType.roomTypeId
        updateData.value.roomTypeCapacity = matchingRoomType.capacity
        console.log('✅ Found matching room type:', matchingRoomType.roomTypeId)
        
        // ✅ Step 3: Fetch available rooms untuk room type ini
        // IMPORTANT: Include booking dates dan exclude current booking
        try {
          await bookingStore.fetchAvailableRooms(
            matchingRoomType.roomTypeId,
            updateData.value.checkIn,
            updateData.value.checkOut,
            updateData.value.bookingId  // ✅ Exclude current booking
          )
          
          console.log('✅ Available rooms fetched:', bookingStore.availableRooms.length)
          console.log('📋 Available rooms:', bookingStore.availableRooms)
          
          // ✅ Step 4: Find room by name dan set roomId
          const rooms = bookingStore.availableRooms
          const matchingRoom = rooms.find(r => 
            r.name?.toLowerCase() === updateData.value?.roomName?.toLowerCase() ||
            r.name?.toLowerCase() === updateData.value?.roomName?.toLowerCase()
          )
          
          if (matchingRoom) {
            updateData.value.roomId = matchingRoom.roomId
          } else {
            console.warn('⚠️ Room not found by name:', updateData.value.roomName)
            
            // ✅ Fallback: Set first available room
            if (rooms.length > 0) {
              updateData.value.roomId = rooms[0].roomId
              console.log('✅ Using first available room:', rooms[0].roomId)
            }
          }
          
        } catch (roomErr) {
          console.error('⚠️ Error fetching available rooms:', roomErr)
          // Continue anyway - user dapat memilih manual
        }
      }
    }

    console.log('✅ Final update data with all IDs:', updateData.value)

  } catch (err) {
    console.error('❌ Error fetching additional data:', err)
    toast.error('Warning: Some fields may not be pre-filled', {
      description: 'You can manually select them'
    })
  }
}

const updateBillForBooking = async (
  totalPrice: number,
  billIdToUpdate: string
): Promise<{ billId: string; status: string }> => {
  try {
    console.log('💳 === updating BILL FOR BOOKING ===')
    
    // ✅ Add null checks
    if (!updateData.value) {
      throw new Error('Update data is not available')
    }

    if (!updateData.value.customerId) {
      throw new Error('Customer ID is required')
    }

    const billUpdateRequest: UpdateBillRequest = {
      customerId: updateData.value.customerId,  // ✅ Now safe - checked above
      serviceName: 'accommodation',
      serviceReferenceId: bookingId.value,
      amount: totalPrice,
      description: `Update booking: ${bookingId.value}`
    }

    console.log('💳 Bill update request:', billUpdateRequest)

    // ✅ Pass billIdToUpdate as first parameter
    const billResult = await billStore.updateBill(billIdToUpdate, billUpdateRequest)
    
    console.log('✅ Bill updated successfully:', billResult)
    return billResult

  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to update bill'
    console.error('❌ Error updating bill:', err)
    throw new Error(`Bill update failed: ${errorMsg}`)
  }
}

// ✅ Fetch Bill ID by service reference
const getBillIdByServiceReference = async (bookingId: string): Promise<string> => {
  try {
    console.log('🔍 Fetching Bill ID by service reference:', bookingId)
    
    const apiBase = import.meta.env.VITE_API_BILL_URL || 'http://localhost:8082/api'
    const apiUrl = `${apiBase}/bill/reference/${bookingId}`
    
    console.log('📡 API URL:', apiUrl)

    // ✅ Get API Key dari env
    const apiKey = import.meta.env.VITE_API_KEY_BE_BILL || ''
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      'API-Key': apiKey
    }

    const response = await fetch(apiUrl, {
      method: 'GET',
      headers
    })

    console.log('📥 Response status:', response.status)

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: Failed to fetch bill reference`)
    }

    const data = await response.json()
    console.log('📦 Bill reference response:', data)

    // ✅ Extract bill ID dari response
    const billId = data?.data?.id || data?.id

    if (!billId) {
      throw new Error('Bill ID not found in response')
    }

    console.log('✅ Found Bill ID:', billId)
    return billId

  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to fetch bill ID'
    console.error('❌ Error fetching bill ID:', err)
    throw new Error(`Cannot get Bill ID: ${message}`)
  }
}

// ✅ Fix handleUpdateBooking juga
const handleUpdateBooking = async (formData: UpdateAccommodationBookingRequest) => {
  try {
    console.log('🚀 === UPDATING BOOKING ===')
    updating.value = true

    console.log('📋 Update request data:', formData)

    // ✅ Add validation
    if (!formData || !formData.bookingId) {
      throw new Error('Form data is invalid')
    }

    // ✅ Call store update method
    const updatedBooking = await bookingStore.updateBooking(formData)
    console.log('✅ Booking updated successfully:', updatedBooking)

    const bookingId = updatedBooking.bookingId
    const totalPrice = calculateTotalPrice(formData)

    // ✅ ALWAYS fetch Bill ID by service reference (karena response tidak include billId)
    let billIdToUpdate: string
    
    try {
      console.log('🔍 Fetching Bill ID by service reference...')
      billIdToUpdate = await getBillIdByServiceReference(bookingId)
      console.log('✅ Bill ID found:', billIdToUpdate)
    } catch (billErr) {
      console.error('❌ Failed to get bill ID:', billErr)
      throw new Error(`Cannot update bill: ${billErr instanceof Error ? billErr.message : 'Unknown error'}`)
    }

    // ✅ Update bill dengan billId
    const billResult = await updateBillForBooking(totalPrice, billIdToUpdate)
    console.log('✅ Bill updated:', billResult)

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

const calculateTotalPrice = (bookingData: UpdateAccommodationBookingRequest): number => {
  try {
    // ✅ Add validation
    if (!bookingData || !bookingData.roomId || !bookingData.checkIn || !bookingData.checkOut) {
      console.warn('⚠️ Missing required booking data')
      return 0
    }

    // ✅ Get room price dari availableRooms berdasarkan roomId
    const room = bookingStore.availableRooms.find(r => r.roomId === bookingData.roomId)
    
    if (!room || !room.price) {
      console.warn('⚠️ Room price not found, using 0')
      return 0
    }

    // ✅ Calculate nights
    const checkInDate = new Date(bookingData.checkIn)
    const checkOutDate = new Date(bookingData.checkOut)
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24))
    
    console.log('💰 Price calculation:', {
      roomPrice: room.price,
      nights,
      roomSubtotal: room.price * nights
    })

    // ✅ Room cost
    let totalPrice = room.price * nights

    // ✅ Add breakfast cost jika dipilih (50,000 per malam)
    if (bookingData.breakfast) {
      const breakfastCost = 50000 * nights
      console.log('🍳 Breakfast cost:', breakfastCost)
      totalPrice += breakfastCost
    }

    console.log('💰 Total price:', totalPrice)
    return totalPrice

  } catch (err) {
    console.error('❌ Error calculating total price:', err)
    return 0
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