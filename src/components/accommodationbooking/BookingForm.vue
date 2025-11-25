<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
    <h2 class="text-2xl font-bold text-blue-600 mb-6">Add New Booking</h2>
    
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <!-- ✅ Pre-filled Mode: Show room info with capacity -->
      <div v-if="isPreFilled" class="space-y-6">
        <!-- Room Information (Pre-filled and locked) -->
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 class="text-lg font-semibold text-blue-800 mb-4">🏨 Room Information (Pre-selected)</h3>
          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-blue-600 mb-2">Room ID</label>
              <div class="px-3 py-2 bg-white border border-blue-200 rounded-md text-gray-900 font-medium">
                {{ preFilledData?.roomId }}
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-blue-600 mb-2">Room Name</label>
              <div class="px-3 py-2 bg-white border border-blue-200 rounded-md text-gray-900 font-medium">
                {{ preFilledData?.roomName }}
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-blue-600 mb-2">Property ID</label>
              <div class="px-3 py-2 bg-white border border-blue-200 rounded-md text-gray-900 font-medium">
                {{ preFilledData?.propertyId }}
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-blue-600 mb-2">Room Type ID</label>
              <div class="px-3 py-2 bg-white border border-blue-200 rounded-md text-gray-900 font-medium">
                {{ preFilledData?.roomTypeId }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ✅ Regular Mode: Full dropdown selection -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label for="property" class="block text-sm font-medium text-blue-600 mb-2">Property Name</label>
          <select
            id="property"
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
          <!-- Debug info untuk dropdown -->
          <p v-if="availableProperties.length === 0" class="text-xs text-red-500 mt-1">
            No properties loaded. Check console for errors.
          </p>
          <p v-else class="text-xs text-green-600 mt-1">
            {{ availableProperties.length }} properties available
          </p>
        </div>

        <div>
          <label for="roomType" class="block text-sm font-medium text-blue-600 mb-2">Room Type</label>
          <select
            id="roomType"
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
          <p v-if="formData.propertyId && availableRoomTypes.length === 0" class="text-xs text-red-500 mt-1">
            No room types loaded for this property.
          </p>
          <p v-else-if="availableRoomTypes.length > 0" class="text-xs text-green-600 mt-1">
            {{ availableRoomTypes.length }} room types available
          </p>
        </div>
      </div>

      <!-- ✅ Room Selection (hanya untuk regular mode) -->
      <div v-if="!isPreFilled">
        <label for="room" class="block text-sm font-medium text-blue-600 mb-2">Room Name</label>
        <select
          id="room"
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
          >
            {{ room.name }}
          </option>
        </select>
        <p v-if="formData.roomTypeId && formData.checkIn && formData.checkOut && availableRooms.length === 0" class="text-xs text-red-500 mt-1">
          No available rooms for selected criteria.
        </p>
        <p v-else-if="availableRooms.length > 0" class="text-xs text-green-600 mt-1">
          {{ availableRooms.length }} rooms available
        </p>
      </div>

      <!-- Date Selection -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <label for="checkIn" class="block text-sm font-medium text-blue-600 mb-2">Check-in Date</label>
          <input
            id="checkIn"
            v-model="formData.checkIn"
            @change="handleDateChange"
            type="date"
            :min="today"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
        </div>

        <div>
          <label for="checkOut" class="block text-sm font-medium text-blue-600 mb-2">Check-out Date</label>
          <input
            id="checkOut"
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
          <label for="customerId" class="block text-sm font-medium text-blue-600 mb-2">
            Customer ID 
            <span class="text-xs text-gray-500">(Auto-generated UUID)</span>
          </label>
          <div class="flex gap-2">
            <input
              id="customerId"
              v-model="formData.customerId"
              type="text"
              placeholder="Click Generate to create UUID"
              :class="[
                'flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
                isValidUUID(formData.customerId) ? 'border-green-300 bg-green-50' : 'border-gray-300'
              ]"
              required
            >
            <button
              type="button"
              @click="generateCustomerId"
              class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm"
            >
              Generate
            </button>
          </div>
          <p v-if="formData.customerId && !isValidUUID(formData.customerId)" class="text-red-500 text-xs mt-1">
            Invalid UUID format
          </p>
        </div>

        <div>
          <label for="customerName" class="block text-sm font-medium text-blue-600 mb-2">Customer Name</label>
          <input
            id="customerName"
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
          <label for="customerEmail" class="block text-sm font-medium text-blue-600 mb-2">Customer Email</label>
          <input
            id="customerEmail"
            v-model="formData.customerEmail"
            type="email"
            placeholder="Enter Customer Email"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
        </div>

        <div>
          <label for="customerPhone" class="block text-sm font-medium text-blue-600 mb-2">Customer Phone</label>
          <input
            id="customerPhone"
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

      <!-- Capacity and Breakfast -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <!-- ✅ Dynamic capacity label dengan room type max capacity -->
          <label for="capacity" class="block text-sm font-medium text-blue-600 mb-2">
            Capacity
            <span v-if="currentRoomTypeCapacity" class="text-xs text-gray-500">
              (Room Type Max Capacity: {{ currentRoomTypeCapacity }})
            </span>
          </label>
          <input
            id="capacity"
            v-model.number="formData.capacity"
            type="number"
            min="1"
            :max="currentRoomTypeCapacity || 10"
            placeholder="0"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
          <p v-if="currentRoomTypeCapacity && formData.capacity > currentRoomTypeCapacity" class="text-red-500 text-xs mt-1">
            Capacity cannot exceed room type maximum ({{ currentRoomTypeCapacity }})
          </p>
        </div>

        <div>
          <label for="breakfast" class="block text-sm font-medium text-blue-600 mb-2">Breakfast (+ Rp 50,000)</label>
          <select
            id="breakfast"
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

      <!-- Debug Info -->
      <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 text-xs">
        <h4 class="font-semibold text-gray-700 mb-2">Debug Info:</h4>
        <p><strong>Mode:</strong> {{ isPreFilled ? 'Pre-filled' : 'Regular dropdown' }}</p>
        <p><strong>Pre-filled Data:</strong> {{ preFilledData ? 'Available' : 'Not available' }}</p>
        <p><strong>Room ID:</strong> {{ formData.roomId || 'Not set' }}</p>
        <p><strong>Room Name:</strong> {{ formData.roomName || 'Not set' }}</p>
        <p><strong>Property ID:</strong> {{ formData.propertyId || 'Not set' }}</p>
        <p><strong>Room Type ID:</strong> {{ formData.roomTypeId || 'Not set' }}</p>
        <p><strong>Customer ID:</strong> {{ formData.customerId ? 'Generated' : 'Not generated' }}</p>
        <p><strong>Customer Name:</strong> {{ formData.customerName || 'Not set' }}</p>
        <p><strong>Check-in:</strong> {{ formData.checkIn || 'Not set' }}</p>
        <p><strong>Check-out:</strong> {{ formData.checkOut || 'Not set' }}</p>
        <p><strong>Current Room Type Capacity:</strong> {{ currentRoomTypeCapacity || 'Not determined' }}</p>
        <p><strong>Form Valid:</strong> <span :class="isFormValid ? 'text-green-600' : 'text-red-600'">{{ isFormValid }}</span></p>
        <p><strong>Error Message:</strong> {{ errorMessage || 'None' }}</p>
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
            Creating...
          </span>
          <span v-else">Save</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '@/components/stores/auth.store'
import { useAccommodationBookingStore } from '@/components/stores/accommodationbooking/accommodationbooking.store'
import type { 
  CreateAccommodationBookingRequest,
  CreateAccommodationBookingDetail
} from '@/components/interfaces/accommodationbooking.interface'

// Props
interface Props {
  preFilledData?: CreateAccommodationBookingDetail | null
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  preFilledData: null,
  loading: false
})

// Emits
const emit = defineEmits<{
  submit: [data: CreateAccommodationBookingRequest]
  back: []
}>()

// Stores
const authStore = useAuthStore()
const bookingStore = useAccommodationBookingStore()

// State
const formData = ref<CreateAccommodationBookingRequest>({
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

// ✅ UUID validation function
const isValidUUID = (uuid: string): boolean => {
  if (!uuid) return false
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
  return uuidRegex.test(uuid)
}

// ✅ Generate UUID function
const generateCustomerId = () => {
  const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c == 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
  
  formData.value.customerId = uuid
  console.log('✅ Generated customer ID:', uuid)
}

// ✅ Get current room type capacity
const currentRoomTypeCapacity = computed(() => {
  if (isPreFilled.value && props.preFilledData?.roomTypeCapacity) {
    return props.preFilledData.roomTypeCapacity
  }
  
  if (formData.value.roomTypeId && availableRoomTypes.value.length > 0) {
    const roomType = availableRoomTypes.value.find(rt => rt.roomTypeId === formData.value.roomTypeId)
    return roomType?.capacity || null
  }
  
  return null
})

// ✅ Pre-filled check
const isPreFilled = computed(() => {
  if (!props.preFilledData) {
    return false
  }

  const hasAllFields = !!(
    props.preFilledData.roomId && 
    props.preFilledData.propertyId && 
    props.preFilledData.roomTypeId && 
    props.preFilledData.roomName
  )
  
  return hasAllFields
})

const availableProperties = computed(() => bookingStore.availableProperties)
const availableRoomTypes = computed(() => bookingStore.availableRoomTypes)
const availableRooms = computed(() => bookingStore.availableRooms)

const today = computed(() => {
  const now = new Date()
  return now.toISOString().split('T')[0]
})

const isFormValid = computed(() => {
  console.log('🔍 Checking form validity...')
  console.log('📋 Form data:', formData.value)
  console.log('🎭 Mode:', isPreFilled.value ? 'Pre-filled' : 'Regular')
  
  const basicValid = formData.value.checkIn &&
         formData.value.checkOut &&
         formData.value.customerId &&
         isValidUUID(formData.value.customerId) &&
         formData.value.customerName &&
         formData.value.customerEmail &&
         formData.value.customerPhone &&
         formData.value.customerPhone.length >= 10 &&
         formData.value.customerPhone.length <= 15 &&
         formData.value.capacity > 0 &&
         // ✅ Check capacity doesn't exceed room type max
         (!currentRoomTypeCapacity.value || formData.value.capacity <= currentRoomTypeCapacity.value) &&
         !errorMessage.value

  if (isPreFilled.value) {
    // ✅ Pre-filled mode: room info sudah ada, tinggal check basic fields
    const preFilledValid = basicValid && 
                          formData.value.roomId &&
                          formData.value.roomName &&
                          formData.value.propertyId && 
                          formData.value.roomTypeId
    
    console.log('🎯 Pre-filled validation:', {
      basicValid,
      hasRoomId: !!formData.value.roomId,
      hasRoomName: !!formData.value.roomName,
      hasPropertyId: !!formData.value.propertyId,
      hasRoomTypeId: !!formData.value.roomTypeId,
      preFilledValid
    })
    
    return preFilledValid
  }
  
  // ✅ Regular mode: need all dropdown selections
  const regularValid = basicValid && 
                       formData.value.roomId &&
                       formData.value.roomName &&
                       formData.value.propertyId && 
                       formData.value.roomTypeId
  
  console.log('🎯 Regular validation:', {
    basicValid,
    hasRoomId: !!formData.value.roomId,
    hasRoomName: !!formData.value.roomName,
    hasPropertyId: !!formData.value.propertyId,
    hasRoomTypeId: !!formData.value.roomTypeId,
    regularValid
  })
  
  return regularValid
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
  console.log('🔄 Property changed to:', formData.value.propertyId)
  console.log('🎭 Mode:', isPreFilled.value ? 'Pre-filled' : 'Regular')
  
  // ✅ Only allow property change in regular mode
  if (isPreFilled.value) {
    console.log('🎯 Pre-filled mode - property change blocked')
    return
  }
  
  // Reset dependent fields in regular mode
  formData.value.roomTypeId = ''
  formData.value.roomId = ''
  formData.value.roomName = ''
  
  if (formData.value.propertyId) {
    try {
      console.log('🔄 Fetching room types for property:', formData.value.propertyId)
      await bookingStore.fetchRoomTypesByProperty(formData.value.propertyId)
      console.log('✅ Room types loaded:', bookingStore.availableRoomTypes.length)
      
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

// ✅ Fix handleRoomTypeChange - Don't reset room data in pre-filled mode
const handleRoomTypeChange = async () => {
  console.log('🔄 Room type changed to:', formData.value.roomTypeId)
  console.log('🎭 Mode:', isPreFilled.value ? 'Pre-filled' : 'Regular')
  
  // ✅ Only reset room data in regular mode
  if (!isPreFilled.value) {
    console.log('🔄 Regular mode - resetting room fields')
    formData.value.roomId = ''
    formData.value.roomName = ''
    formData.value.capacity = 1
  } else {
    console.log('🎯 Pre-filled mode - keeping existing room data')
    console.log('  - roomId:', formData.value.roomId)
    console.log('  - roomName:', formData.value.roomName)
  }

  // ✅ Only fetch available rooms in regular mode
  if (!isPreFilled.value && formData.value.roomTypeId && formData.value.checkIn && formData.value.checkOut) {
    try {
      console.log('🔄 Fetching available rooms for regular mode:', {
        roomTypeId: formData.value.roomTypeId,
        checkIn: formData.value.checkIn,
        checkOut: formData.value.checkOut
      })
      
      await bookingStore.fetchAvailableRooms(
        formData.value.roomTypeId,
        formData.value.checkIn,
        formData.value.checkOut
      )
      
      console.log('✅ Available rooms loaded:', bookingStore.availableRooms.length)
      
    } catch (error) {
      console.error('Failed to fetch available rooms:', error)
      errorMessage.value = 'Failed to load available rooms'
    }
  } else if (isPreFilled.value) {
    console.log('🎯 Pre-filled mode - skipping room availability fetch')
  }
}

// ✅ Fix handleDateChange - Skip room type change in pre-filled mode
const handleDateChange = async () => {
  console.log('🔄 Date changed - validating dates...')
  validateDates()
  
  // ✅ Only trigger room availability refresh in regular mode
  if (!isPreFilled.value && formData.value.roomTypeId && formData.value.checkIn && formData.value.checkOut) {
    console.log('🔄 Regular mode - refreshing room availability for new dates')
    await handleRoomTypeChange()
  } else if (isPreFilled.value) {
    console.log('🎯 Pre-filled mode - skipping room availability refresh')
    console.log('  - Room already selected:', formData.value.roomId)
  } else {
    console.log('🔄 Not enough data to refresh room availability')
  }
}

const handleRoomChange = () => {
  const selectedRoom = availableRooms.value.find(room => room.roomId === formData.value.roomId)
  if (selectedRoom) {
    formData.value.roomName = selectedRoom.name
  }
}

const handleSubmit = () => {
  console.log('📝 === FORM SUBMISSION ATTEMPTED ===')
  console.log('📋 Current form data:', formData.value)
  console.log('🎭 Mode:', isPreFilled.value ? 'Pre-filled' : 'Regular')
  console.log('✅ Form valid:', isFormValid.value)
  
  // ✅ Additional validation for submission
  if (!isValidUUID(formData.value.customerId)) {
    errorMessage.value = 'Please generate a valid Customer ID (UUID format)'
    console.error('❌ Invalid customer ID')
    return
  }

  if (formData.value.customerPhone.length < 10 || formData.value.customerPhone.length > 15) {
    errorMessage.value = 'Customer phone must be between 10 and 15 digits'
    console.error('❌ Invalid phone number')
    return
  }

  if (currentRoomTypeCapacity.value && formData.value.capacity > currentRoomTypeCapacity.value) {
    errorMessage.value = `Capacity cannot exceed room type maximum (${currentRoomTypeCapacity.value})`
    console.error('❌ Capacity exceeds maximum')
    return
  }
  
  if (!isFormValid.value) {
    errorMessage.value = 'Please fill in all required fields correctly'
    console.error('❌ Form not valid')
    return
  }

  console.log('✅ All validations passed, emitting submit...')
  emit('submit', { ...formData.value })
}

const handleBack = () => {
  emit('back')
}

// ✅ Initialize form dengan auto-fill dari auth store
const initializeForm = () => {
  console.log('🔄 initializeForm called')
  console.log('📦 preFilledData:', props.preFilledData)
  console.log('👤 Auth user:', authStore.user)
  
  // ✅ AUTO-FILL dari auth store
  if (authStore.isAuthenticated && authStore.user) {
    console.log('✅ User authenticated, auto-filling customer info...')
    formData.value.customerId = authStore.user.id || ''
    formData.value.customerName = authStore.user.name || authStore.user.email || ''
    formData.value.customerEmail = authStore.user.email || ''
    
    console.log('✅ Customer info auto-filled:', {
      customerId: formData.value.customerId,
      customerName: formData.value.customerName,
      customerEmail: formData.value.customerEmail
    })
  } else {
    console.warn('⚠️ User not authenticated, customer info not auto-filled')
  }
  
  // ✅ Fill room data dari preFilledData
  if (props.preFilledData) {
    console.log('✅ Has preFilledData, setting room values...')
    
    formData.value.roomId = props.preFilledData.roomId || ''
    formData.value.roomName = props.preFilledData.roomName || ''
    formData.value.propertyId = props.preFilledData.propertyId || ''
    formData.value.roomTypeId = props.preFilledData.roomTypeId || ''
    
    console.log('✅ Form data after initialization:', formData.value)
    console.log('✅ isPreFilled after init:', isPreFilled.value)
    console.log('✅ isFormValid after init:', isFormValid.value)
  }
}

// ✅ Watch for auth changes (login/logout)
watch(() => authStore.user, (newUser) => {
  console.log('🔄 Auth user changed:', newUser)
  if (newUser && authStore.isAuthenticated) {
    formData.value.customerId = newUser.id || ''
    formData.value.customerName = newUser.name || newUser.email || ''
    formData.value.customerEmail = newUser.email || ''
    
    console.log('✅ Customer info updated from auth change')
  }
}, { deep: true })

// Watch for pre-filled data changes
watch(() => props.preFilledData, (newData) => {
  console.log('🔄 preFilledData watcher triggered:', newData)
  initializeForm()
}, { immediate: true, deep: true })

// Lifecycle
onMounted(async () => {
  console.log('🎯 BookingForm mounted')
  console.log('👤 Auth state:', {
    isAuthenticated: authStore.isAuthenticated,
    user: authStore.user
  })
  console.log('🎭 Initial mode:', isPreFilled.value ? 'Pre-filled' : 'Regular')
  
  // Force initialization
  initializeForm()
  
  if (!isPreFilled.value) {
    try {
      console.log('🔄 Fetching properties for regular mode...')
      await bookingStore.fetchAvailableProperties()
      console.log('✅ Properties loaded:', bookingStore.availableProperties.length)
    } catch (error) {
      console.error('❌ Failed to fetch properties:', error)
      errorMessage.value = 'Failed to load available properties'
    }
  }
})
</script>