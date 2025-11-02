<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
    <h2 class="text-2xl font-bold text-blue-600 mb-6">Update Booking</h2>
    
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <!-- Booking ID (Read-only) -->
      <div v-if="formData.bookingId" class="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 class="text-lg font-semibold text-blue-800 mb-4">📋 Booking Information</h3>
        <div>
          <label class="block text-sm font-medium text-blue-600 mb-2">Booking ID</label>
          <div class="px-3 py-2 bg-white border border-blue-200 rounded-md text-gray-900 font-medium">
            {{ formData.bookingId }}
          </div>
        </div>
      </div>

      <!-- Property and Room Type Selection -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label for="property-update" class="block text-sm font-medium text-blue-600 mb-2">Property</label>
          <select
            id="property-update"
            v-model="formData.propertyId"
            @change="handlePropertyChange"
            :disabled="loading"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">Select Property</option>
            <option 
              v-for="property in availableProperties" 
              :key="property.propertyId" 
              :value="property.propertyId"
            >
              {{ property.propertyName }}
            </option>
          </select>
        </div>

        <div>
          <label for="roomType-update" class="block text-sm font-medium text-blue-600 mb-2">Room Type</label>
          <select
            id="roomType-update"
            v-model="formData.roomTypeId"
            @change="handleRoomTypeChange"
            :disabled="loading || !formData.propertyId"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">{{ !formData.propertyId ? 'Select Property first' : 'Select Room Type' }}</option>
            <option 
              v-for="roomType in availableRoomTypes" 
              :key="roomType.roomTypeId" 
              :value="roomType.roomTypeId"
            >
              {{ roomType.name }}
            </option>
          </select>
        </div>
      </div>

      <!-- Room Name and Capacity -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label for="room-update" class="block text-sm font-medium text-blue-600 mb-2">Room Name</label>
          <select
            id="room-update"
            v-model="formData.roomId"
            @change="handleRoomChange"
            :disabled="loading || !formData.roomTypeId || !formData.checkIn || !formData.checkOut"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option value="">
              {{ !formData.roomTypeId ? 'Select Room Type first' : 
                 (!formData.checkIn || !formData.checkOut) ? 'Select dates first' : 
                 'Select Room' }}
            </option>
            <option 
              v-for="room in availableRooms" 
              :key="room.roomId" 
              :value="room.roomId"
              :class="{ 'font-semibold text-blue-600': room.roomId === props.updateData?.roomId }"
            >
              {{ room.name }}
              {{ room.roomId === props.updateData?.roomId ? ' (Current Room)' : '' }}
            </option>
          </select>
          
          <!-- ✅ Show info if current room is pre-selected -->
          <div v-if="formData.roomId === props.updateData?.roomId" class="mt-2 text-sm text-blue-600">
            ℹ️ This is your current room - you can keep it or change to another available room
          </div>
        </div>

        <div>
          <label for="capacity-update" class="block text-sm font-medium text-blue-600 mb-2">Capacity</label>
          <input
            id="capacity-update"
            v-model.number="formData.capacity"
            type="number"
            min="1"
            :max="currentRoomTypeCapacity || 10"
            placeholder="0"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
        </div>
      </div>

      <!-- Check-in and Check-out Dates -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label for="checkIn-update" class="block text-sm font-medium text-blue-600 mb-2">Check-in Date</label>
          <input
            id="checkIn-update"
            v-model="formData.checkIn"
            @change="handleDateChange"
            type="date"
            :min="today"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
        </div>

        <div>
          <label for="checkOut-update" class="block text-sm font-medium text-blue-600 mb-2">Check-out Date</label>
          <input
            id="checkOut-update"
            v-model="formData.checkOut"
            @change="handleDateChange"
            type="date"
            :min="formData.checkIn || today"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
        </div>
      </div>

      <!-- Customer Information -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label for="customerId-update" class="block text-sm font-medium text-blue-600 mb-2">Customer ID</label>
          <input
            id="customerId-update"
            v-model="formData.customerId"
            type="text"
            class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            readonly
            required
          >
        </div>

        <div>
          <label for="customerName-update" class="block text-sm font-medium text-blue-600 mb-2">Customer Name</label>
          <input
            id="customerName-update"
            v-model="formData.customerName"
            type="text"
            placeholder="Enter Customer Name"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label for="customerEmail-update" class="block text-sm font-medium text-blue-600 mb-2">Customer Email</label>
          <input
            id="customerEmail-update"
            v-model="formData.customerEmail"
            type="email"
            placeholder="Enter Customer Email"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
        </div>

        <div>
          <label for="customerPhone-update" class="block text-sm font-medium text-blue-600 mb-2">Customer Phone</label>
          <input
            id="customerPhone-update"
            v-model="formData.customerPhone"
            type="tel"
            placeholder="Enter Customer Phone (10-15 digits)"
            minlength="10"
            maxlength="15"
            pattern="[0-9]{10,15}"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
        </div>
      </div>

      <!-- Breakfast Selection -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label for="breakfast-update" class="block text-sm font-medium text-blue-600 mb-2">Breakfast (+ Rp 50,000)</label>
          <select
            id="breakfast-update"
            v-model="formData.breakfast"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
            <option :value="false">No</option>
            <option :value="true">Yes</option>
          </select>
        </div>
      </div>

      <!-- Error Messages -->
      <div v-if="errorMessage" class="bg-red-50 border border-red-200 rounded-lg p-4">
        <p class="text-red-800 text-sm">{{ errorMessage }}</p>
      </div>

      <!-- Action Buttons -->
      <div class="flex gap-4 pt-6">
        <button
          type="button"
          @click="handleBack"
          class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          Back
        </button>
        <button
          type="submit"
          :disabled="loading || !isFormValid"
          class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="loading" class="flex items-center">
            <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Updating...
          </span>
          <span v-else>Save</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useAccommodationBookingStore } from '@/components/stores/accommodationbooking/accommodationbooking.store'
import type { 
  UpdateAccommodationBookingRequest,
  UpdateAccommodationBookingDetail
} from '@/components/interfaces/accommodationbooking.interface'

// Props
interface Props {
  updateData?: UpdateAccommodationBookingDetail | null
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  updateData: null,
  loading: false
})

// Emits
const emit = defineEmits<{
  submit: [data: UpdateAccommodationBookingRequest]
  back: []
}>()

// Store
const bookingStore = useAccommodationBookingStore()

// State
const formData = ref<UpdateAccommodationBookingRequest>({
  bookingId: '',
  propertyId: '',
  roomTypeId: '',
  roomId: '',
  roomName: '',
  checkIn: '',
  checkOut: '',
  customerId: '',
  customerName: '',
  customerEmail: '',
  customerPhone: '',
  breakfast: false,
  capacity: 1
})

const errorMessage = ref('')

// Computed
const availableProperties = computed(() => bookingStore.availableProperties)
const availableRoomTypes = computed(() => bookingStore.availableRoomTypes)
const availableRooms = computed(() => bookingStore.availableRooms)

const today = computed(() => {
  const now = new Date()
  return now.toISOString().split('T')[0]
})

const currentRoomTypeCapacity = computed(() => {
  if (props.updateData?.roomTypeCapacity) {
    return props.updateData.roomTypeCapacity
  }
  
  if (formData.value.roomTypeId && availableRoomTypes.value.length > 0) {
    const roomType = availableRoomTypes.value.find(rt => rt.roomTypeId === formData.value.roomTypeId)
    return roomType?.capacity || null
  }
  
  return null
})

const isFormValid = computed(() => {
  return formData.value.bookingId &&
         formData.value.propertyId &&
         formData.value.roomTypeId &&
         formData.value.roomId &&
         formData.value.roomName &&
         formData.value.checkIn &&
         formData.value.checkOut &&
         formData.value.customerId &&
         formData.value.customerName &&
         formData.value.customerEmail &&
         formData.value.customerPhone &&
         formData.value.customerPhone.length >= 10 &&
         formData.value.customerPhone.length <= 15 &&
         formData.value.capacity > 0 &&
         (!currentRoomTypeCapacity.value || formData.value.capacity <= currentRoomTypeCapacity.value) &&
         !errorMessage.value
})

// Methods
const validateDates = () => {
  errorMessage.value = ''
  
  if (!formData.value.checkIn || !formData.value.checkOut) {
    return
  }
  
  const checkIn = new Date(formData.value.checkIn)
  const checkOut = new Date(formData.value.checkOut)
  const now = new Date()
  
  if (checkIn < now) {
    errorMessage.value = 'Check-in date cannot be in the past'
    return
  }
  
  if (checkOut <= checkIn) {
    errorMessage.value = 'Check-out date must be after check-in date'
    return
  }
  
  const daysDiff = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24))
  if (daysDiff > 30) {
    errorMessage.value = 'Maximum stay is 30 days'
    return
  }
}

const handlePropertyChange = async () => {
  formData.value.roomTypeId = ''
  formData.value.roomId = ''
  formData.value.roomName = ''
  
  if (formData.value.propertyId) {
    try {
      await bookingStore.fetchRoomTypesByProperty(formData.value.propertyId)
      
      if (bookingStore.availableRoomTypes.length === 0) {
        errorMessage.value = 'No room types available for this property'
      } else {
        errorMessage.value = ''
      }
    } catch (error) {
      console.error('Failed to fetch room types:', error)
      errorMessage.value = 'Failed to load room types for this property'
    }
  }
}

const handleRoomTypeChange = async () => {
  formData.value.roomId = ''
  formData.value.roomName = ''

  if (formData.value.roomTypeId && formData.value.checkIn && formData.value.checkOut) {
    try {
      console.log('🔄 Fetching available rooms for update mode...')
      console.log('🎯 Excluding booking ID:', formData.value.bookingId)
      
      // ✅ Pass current booking ID to exclude from availability check
      await bookingStore.fetchAvailableRooms(
        formData.value.roomTypeId,
        formData.value.checkIn,
        formData.value.checkOut,
        formData.value.bookingId // ✅ Exclude current booking
      )
      
      console.log('✅ Available rooms loaded (excluding current booking):', bookingStore.availableRooms.length)
      
    } catch (error) {
      console.error('Failed to fetch available rooms:', error)
      errorMessage.value = 'Failed to load available rooms'
    }
  }
}

const handleDateChange = async () => {
  validateDates()
  
  if (formData.value.roomTypeId && formData.value.checkIn && formData.value.checkOut) {
    console.log('🔄 Date changed - refreshing room availability...')
    console.log('🎯 Excluding booking ID:', formData.value.bookingId)
    
    // ✅ Reset room selection when dates change
    const currentRoomId = formData.value.roomId
    const currentRoomName = formData.value.roomName
    
    await handleRoomTypeChange()
    
    // ✅ Try to restore previous room selection if still available
    if (currentRoomId && bookingStore.availableRooms.length > 0) {
      const roomStillAvailable = bookingStore.availableRooms.find(room => room.roomId === currentRoomId)
      if (roomStillAvailable) {
        formData.value.roomId = currentRoomId
        formData.value.roomName = currentRoomName
        console.log('✅ Previous room selection restored:', currentRoomId)
      } else {
        console.log('⚠️ Previous room no longer available on new dates')
      }
    }
  }
}

const handleRoomChange = () => {
  const selectedRoom = availableRooms.value.find(room => room.roomId === formData.value.roomId)
  if (selectedRoom) {
    formData.value.roomName = selectedRoom.name
  }
}

const handleSubmit = () => {
  if (!isFormValid.value) {
    errorMessage.value = 'Please fill in all required fields correctly'
    return
  }

  if (formData.value.customerPhone.length < 10 || formData.value.customerPhone.length > 15) {
    errorMessage.value = 'Customer phone must be between 10 and 15 digits'
    return
  }

  if (currentRoomTypeCapacity.value && formData.value.capacity > currentRoomTypeCapacity.value) {
    errorMessage.value = `Capacity cannot exceed room type maximum (${currentRoomTypeCapacity.value})`
    return
  }

  emit('submit', { ...formData.value })
}

const handleBack = () => {
  emit('back')
}

const initializeForm = () => {
  if (props.updateData) {
    formData.value = {
      bookingId: props.updateData.bookingId,
      propertyId: props.updateData.propertyId,
      roomTypeId: props.updateData.roomTypeId,
      roomId: props.updateData.roomId,
      roomName: props.updateData.roomName,
      checkIn: props.updateData.checkIn,
      checkOut: props.updateData.checkOut,
      customerId: props.updateData.customerId,
      customerName: props.updateData.customerName,
      customerEmail: props.updateData.customerEmail,
      customerPhone: props.updateData.customerPhone,
      breakfast: props.updateData.breakfast,
      capacity: props.updateData.capacity
    }
  }
}

// Watchers
watch(() => props.updateData, (newData) => {
  if (newData) {
    initializeForm()
  }
}, { immediate: true, deep: true })

// Lifecycle
onMounted(async () => {
  initializeForm()
  
  try {
    await bookingStore.fetchAvailableProperties()
    
    if (formData.value.propertyId) {
      await bookingStore.fetchRoomTypesByProperty(formData.value.propertyId)
      
      if (formData.value.roomTypeId && formData.value.checkIn && formData.value.checkOut) {
        console.log('🔄 Initial load - fetching available rooms for update mode...')
        console.log('🎯 Excluding booking ID:', formData.value.bookingId)
        
        // ✅ Pass current booking ID to exclude from initial availability check
        await bookingStore.fetchAvailableRooms(
          formData.value.roomTypeId,
          formData.value.checkIn,
          formData.value.checkOut,
          formData.value.bookingId // ✅ Exclude current booking
        )
        
        console.log('✅ Initial available rooms loaded (excluding current booking):', bookingStore.availableRooms.length)
      }
    }
  } catch (error) {
    console.error('❌ Failed to fetch dropdown data:', error)
    errorMessage.value = 'Failed to load dropdown data'
  }
})
</script>