<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useRoomTypeStore } from '@/components/stores/roomtype/roomtype.store'
import type { CreateRoomTypeInPropertyRequest } from '@/components/interfaces/property.interface'
import type { 
  AddRoomTypesToPropertyRequest, 
  CreateRoomTypeRequest 
} from '@/components/interfaces/roomtype.interface'

import RoomTypesSection from '@/components/property/RoomTypesSection.vue'

// Router
const router = useRouter()
const route = useRoute()

// Store
const roomTypeStore = useRoomTypeStore()

// Reactive data
const error = ref<string>('')
const roomTypes = ref<CreateRoomTypeInPropertyRequest[]>([])

// Get property ID from route
const getPropertyId = (): string => {
  return route.params.propertyId as string
}

// ✅ Extract property type from property ID prefix (as fallback only)
const getPropertyTypeFromId = (propertyId: string): number => {
  const prefix = propertyId.substring(0, 3).toUpperCase()
  
  console.log('🔍 Extracting property type from ID:', { propertyId, prefix })
  
  switch (prefix) {
    case 'HOT': 
      console.log('✅ Detected Hotel (type 1)')
      return 1 // Hotel
    case 'VIL': 
      console.log('✅ Detected Villa (type 2)')
      return 2 // Villa
    case 'APT': 
      console.log('✅ Detected Apartment (type 3)')
      return 3 // Apartment
    default:
      console.warn('⚠️ Unknown property type prefix:', prefix)
      return 0 // Unknown
  }
}

// ✅ Computed property type - prefer API response over extracted
const propertyTypeFromAPI = computed(() => {
  return roomTypeStore.currentProperty?.propertyType || 0
})

// ✅ Computed property type from property ID (fallback)
const propertyTypeFromId = computed(() => {
  const propertyId = getPropertyId()
  return getPropertyTypeFromId(propertyId)
})

// ✅ Use API type first, fallback to extracted type
const propertyType = computed(() => {
  const apiType = propertyTypeFromAPI.value
  if (apiType > 0) {
    console.log('✅ Using propertyType from API:', apiType)
    return apiType
  }
  
  const extractedType = propertyTypeFromId.value
  console.log('⚠️ Using fallback propertyType from ID:', extractedType)
  return extractedType
})

// ✅ Computed property type display name
const propertyTypeDisplayName = computed(() => {
  switch (propertyType.value) {
    case 1: return 'Hotel'
    case 2: return 'Villa'
    case 3: return 'Apartment'
    default: return 'Unknown'
  }
})

// Computed
const isFormValid = computed(() => {
  return roomTypes.value.length > 0 && 
         roomTypes.value.every(rt => 
           rt.name.trim() !== '' &&
           rt.facility.trim() !== '' &&
           rt.description.trim() !== '' &&
           rt.capacity > 0 &&
           rt.price >= 0 &&
           rt.floor > 0 &&
           rt.unit > 0
         )
})

// Methods
const loadPropertyData = async () => {
  try {
    error.value = ''
    const propertyId = getPropertyId()
    
    console.log('🚀 Loading property data for room type:', {
      propertyId,
      extractedType: propertyTypeFromId.value
    })
    
    await roomTypeStore.fetchPropertyForRoomType(propertyId)
    
    if (!roomTypeStore.currentProperty) {
      throw new Error('Property not found')
    }
    
    console.log('✅ Property loaded from API:', {
      id: roomTypeStore.currentProperty.propertyId,
      name: roomTypeStore.currentProperty.propertyName,
      propertyType: roomTypeStore.currentProperty.propertyType, // ✅ CHANGED: type -> propertyType
      extractedType: propertyTypeFromId.value
    })
    
    // ✅ Verify if API propertyType matches extracted type
    if (roomTypeStore.currentProperty.propertyType !== propertyTypeFromId.value) {
      console.warn('⚠️ Property type mismatch:', {
        apiPropertyType: roomTypeStore.currentProperty.propertyType,
        extractedType: propertyTypeFromId.value
      })
    }
    
  } catch (err) {
    console.error('❌ Error loading property data:', err)
    error.value = err instanceof Error ? err.message : 'Failed to load property data'
  }
}

// ✅ Alternative version - use extracted type if API fails
const loadPropertyDataWithFallback = async () => {
  try {
    error.value = ''
    const propertyId = getPropertyId()
    const extractedType = getPropertyTypeFromId(propertyId)
    
    console.log('🚀 Loading property with fallback:', {
      propertyId,
      extractedType
    })
    
    try {
      // Try to load from API first
      await roomTypeStore.fetchPropertyForRoomType(propertyId)
    } catch (apiError) {
      console.warn('⚠️ API load failed, using extracted type as fallback')
      
      // Create fallback property data with extracted type
      roomTypeStore.currentProperty = {
        propertyId: propertyId,
        propertyName: `Property ${propertyId}`,
        propertyType: extractedType, // ✅ CHANGED: type -> propertyType
        activeStatus: 1,
        address: 'Loading...',
        description: 'Loading...',
        ownerName: 'Loading...',
        ownerId: 'Loading...',
        province: 0,
        createdDate: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    }
    
  } catch (err) {
    console.error('❌ Error loading property data:', err)
    error.value = err instanceof Error ? err.message : 'Failed to load property data'
  }
}

const handleSubmit = async () => {
  try {
    error.value = ''
    
    const propertyId = getPropertyId()
    // ✅ UPDATED: Use computed propertyType that prefers API response
    const finalPropertyType = propertyType.value
    
    // ✅ UPDATED: Map room types to CreateRoomTypeRequest
    const roomTypesForAPI: CreateRoomTypeRequest[] = roomTypes.value.map(rt => ({
      name: rt.name,
      price: rt.price,
      description: rt.description,
      capacity: rt.capacity,
      facility: rt.facility,
      floor: rt.floor,
      unit: rt.unit
    }))
    
    // ✅ UPDATED: Include propertyType in request
    const requestData: AddRoomTypesToPropertyRequest = {
      propertyId,
      propertyType: finalPropertyType, // ✅ Use propertyType from API
      roomTypes: roomTypesForAPI
    }
    
    console.log('🚀 Submitting room types:', requestData)
    
    if (!finalPropertyType || finalPropertyType === 0) {
      throw new Error('Property type is required. Could not determine from property ID or API.')
    }
    
    await roomTypeStore.addRoomTypesToProperty(requestData)
    console.log('✅ Room types added successfully')
    
    // Redirect back to property detail
    router.push(`/property/${propertyId}`)
    
  } catch (err) {
    console.error('❌ Error adding room types:', err)
    error.value = err instanceof Error ? err.message : 'Failed to add room types'
  }
}

const goBack = () => {
  const propertyId = getPropertyId()
  router.push(`/property/${propertyId}`)
}

// Load data on mount
onMounted(async () => {
  await loadPropertyData()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="roomTypeStore.loading && !roomTypeStore.currentProperty" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span class="ml-4 text-lg text-gray-600">Loading property data...</span>
      </div>

      <!-- Error State -->
      <div v-else-if="roomTypeStore.error && !roomTypeStore.currentProperty" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-center">
          <svg class="w-6 h-6 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
          </svg>
          <div>
            <h3 class="text-red-800 font-medium">Error Loading Property</h3>
            <p class="text-red-700 mt-1">{{ roomTypeStore.error }}</p>
          </div>
        </div>
        <div class="mt-4 space-x-4">
          <button 
            @click="loadPropertyData" 
            class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
          <button 
            @click="loadPropertyDataWithFallback" 
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Use Property ID Type
          </button>
        </div>
      </div>

      <!-- Form -->
      <div v-else-if="roomTypeStore.currentProperty || propertyType > 0" class="bg-white rounded-lg shadow-sm p-8">
        <!-- Header -->
        <div class="mb-8">
          <h1 class="text-3xl font-bold text-blue-600 mb-2">
            Add Room Types for {{ roomTypeStore.currentProperty?.propertyName || `Property ${getPropertyId()}` }}
          </h1>
          <div class="text-lg text-gray-700">
            <strong>Property ID:</strong> {{ getPropertyId() }} | 
            <strong>Type:</strong> {{ propertyTypeDisplayName }}
          </div>
          <p v-if="roomTypeStore.currentProperty" class="text-gray-600 mt-2">
            {{ roomTypeStore.currentProperty.address }}
          </p>
        </div>

        <!-- ✅ Enhanced Debug Panel -->
        <div class="bg-blue-50 p-3 rounded mb-6 text-sm space-y-1">
          <div><strong>Debug Info:</strong></div>
          <div>Property ID: <strong>{{ getPropertyId() }}</strong></div>
          <div>Extracted Type (from ID): <strong>{{ propertyTypeFromId }}</strong></div>
          <div v-if="roomTypeStore.currentProperty">
            API propertyType: <strong>{{ roomTypeStore.currentProperty.propertyType }}</strong>
          </div>
          <div>Final propertyType (used): <strong>{{ propertyType }}</strong> ({{ propertyTypeDisplayName }})</div>
          <div>Room Types Count: <strong>{{ roomTypes.length }}</strong></div>
        </div>

        <!-- Error Display -->
        <div v-if="error" class="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <div class="flex items-center">
            <svg class="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
            </svg>
            <span class="text-red-800">{{ error }}</span>
          </div>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-6">
          <!-- ✅ Use propertyType from API first, fallback to extracted -->
          <RoomTypesSection
            v-model="roomTypes"
            :property-type="propertyType"
          />

          <!-- Action Buttons -->
          <div class="flex justify-between pt-6 border-t">
            <button
              type="button"
              @click="goBack"
              class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Back to Property
            </button>

            <button
              type="submit"
              :disabled="roomTypeStore.loading || !isFormValid"
              class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {{ roomTypeStore.loading ? 'Saving...' : 'Save Room Types' }}
            </button>
          </div>
        </form>
      </div>
    </main>
  </div>
</template>