<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <BookingForm
        :loading="bookingStore.loading || billStore.isLoading"
        @submit="handleCreateBooking"
        @back="handleBack"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAccommodationBookingStore } from '@/components/stores/accommodationbooking/accommodationbooking.store'
import { useBillStore } from '@/components/stores/external/bill.store'
import BookingForm from '@/components/accommodationbooking/BookingForm.vue'
import type { CreateAccommodationBookingRequest } from '@/components/interfaces/accommodationbooking.interface'
import type { CreateBillRequest } from '@/components/interfaces/external/bill.interface'

// Router
const router = useRouter()

// Stores
const bookingStore = useAccommodationBookingStore()
const billStore = useBillStore()

// ✅ Calculate total price dari booking details
const calculateTotalPrice = (bookingData: CreateAccommodationBookingRequest): number => {
  try {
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

// ✅ Create bill dengan booking data
const createBillForBooking = async (
  bookingData: CreateAccommodationBookingRequest,
  bookingId: string,
  totalPrice: number
): Promise<{ billId: string; status: string }> => {
  try {
    console.log('💳 === CREATING BILL FOR BOOKING ===')
    
    const billData: CreateBillRequest = {
      customerId: bookingData.customerId,
      serviceName: 'accommodation',  // ✅ Hardcoded
      serviceReferenceId: bookingId,  // ✅ Reference to booking ID
      amount: totalPrice,  // ✅ Total price dari booking
      description: 'bill accommodation'  // ✅ Hardcoded description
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
      query: { billId: billResult.billId }  // ✅ Pass bill ID as query param
    })

    console.log('✅ === BOOKING & BILL CREATION COMPLETE ===')
    
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error'
    console.error('❌ Error in booking creation flow:', error)
    
    // Alert user
    alert(`❌ Error: ${errorMsg}\n\nPlease try again or contact support.`)
  }
}

const handleBack = () => {
  router.push('/bookings')
}
</script>