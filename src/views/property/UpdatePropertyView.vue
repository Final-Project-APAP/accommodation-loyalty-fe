<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="propertyStore.loading && !propertyData" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span class="ml-4 text-lg text-gray-600">Loading property data...</span>
      </div>

      <!-- Error State -->
      <div v-else-if="propertyStore.error && !propertyData" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-center">
          <svg class="w-6 h-6 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
          </svg>
          <div>
            <h3 class="text-red-800 font-medium">Error Loading Property</h3>
            <p class="text-red-700 mt-1">{{ propertyStore.error }}</p>
          </div>
        </div>
        <button 
          @click="loadPropertyData" 
          class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>

      <!-- Property Form -->
      <PropertyForm
        v-else-if="propertyData && form"
        v-model="form"
        :is-update-mode="true"
        :title="`Update Property - ${propertyData.propertyName}`"
        submit-text="Update Property"
        cancel-text="Back to Detail"
        :loading="propertyStore.loading"
        :error="error"
        @submit-update="handleSubmit"
        @cancel="goBack"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePropertyStore } from '@/stores/property/property.store'
import type { UpdatePropertyRequest, PropertyDetailResponse } from '@/interfaces/property.interface'
import PropertyForm from '@/components/property/PropertyForm.vue'

// Router
const router = useRouter()
const route = useRoute()

// Stores
const propertyStore = usePropertyStore()

// Reactive data
const error = ref<string>('')
const propertyData = ref<PropertyDetailResponse | null>(null)
const form = ref<UpdatePropertyRequest>({
  propertyId: '',
  propertyName: '',
  propertyType: 0,
  province: 0,
  address: '',
  description: '',
  roomTypes: []
})

// Get property ID from route
const getPropertyId = (): string => {
  return route.params.id as string
}

// ✅ Load property data
const loadPropertyData = async () => {
  try {
    error.value = ''
    const propertyId = getPropertyId()
    console.log('🚀 Loading property detail for update:', propertyId)
    
    const data = await propertyStore.fetchPropertyById(propertyId)
    propertyData.value = data
    
    console.log('📝 Property detail loaded:', {
      propertyId: data.propertyId,
      propertyName: data.propertyName,
      type: data.type,
      province: data.province,
      address: data.address,
      roomTypesCount: data.roomTypes?.length
    })
    
  } catch (err) {
    console.error('❌ Error loading property data:', err)
    error.value = err instanceof Error ? err.message : 'Failed to load property data'
  }
}

// ✅ Watch for property data changes and populate form
watch(propertyData, (newProperty) => {
  if (newProperty) {
    console.log('📝 Populating form with property detail data')
    
    // ✅ Map roomTypes properly with all fields
    const mappedRoomTypes = (newProperty.roomTypes || []).map(rt => {
      console.log('🏠 Mapping room type:', {
        roomTypeId: rt.roomTypeId,
        price: rt.price,
        description: rt.description,
        // ✅ Handle optional capacity & facility fields
        capacity: (rt as any).capacity || 1,
        facility: (rt as any).facility || ''
      })
      
      return {
        roomTypeId: rt.roomTypeId || '',
        price: rt.price || 0,
        description: rt.description || '',
        // ✅ Use type assertion for optional fields
        capacity: ((rt as any).capacity as number) || 1,
        facility: ((rt as any).facility as string) || ''
      }
    })
    
    // ✅ Create form data with all fields from PropertyDetailResponse
    const newForm: UpdatePropertyRequest = {
      propertyId: newProperty.propertyId || '',
      propertyName: newProperty.propertyName || '',
      propertyType: newProperty.type || 0,
      province: newProperty.province || 0,
      address: newProperty.address || '',
      description: newProperty.description || '',
      roomTypes: mappedRoomTypes
    }
    
    console.log('✅ Form data populated:')
    console.log('  - propertyId:', newForm.propertyId)
    console.log('  - propertyName:', newForm.propertyName)
    console.log('  - propertyType:', newForm.propertyType)
    console.log('  - province:', newForm.province)
    console.log('  - address:', newForm.address)
    console.log('  - roomTypes:', newForm.roomTypes)
    
    // Update form
    form.value = newForm
  }
}, { deep: true, immediate: true })

// ✅ Handle form submission
const handleSubmit = async (data: UpdatePropertyRequest) => {
  try {
    error.value = ''
    
    console.log('🚀 Submitting property update:', {
      propertyId: data.propertyId,
      propertyName: data.propertyName,
      propertyType: data.propertyType,
      province: data.province,
      roomTypesCount: data.roomTypes.length
    })
    
    // ✅ Ensure all roomTypes have required fields
    const validRoomTypes = data.roomTypes.map(rt => ({
      roomTypeId: rt.roomTypeId || '',
      price: rt.price || 0,
      description: rt.description || '',
      capacity: rt.capacity || 1,
      facility: rt.facility || ''
    }))
    
    const submitData: UpdatePropertyRequest = {
      ...data,
      roomTypes: validRoomTypes
    }
    
    const result = await propertyStore.updatePropertyWithRoomTypes(submitData)
    console.log('✅ Property updated successfully:', result)
    
    // Redirect to property detail
    router.push(`/property/${data.propertyId}`)
    
  } catch (err) {
    console.error('❌ Error updating property:', err)
    error.value = err instanceof Error ? err.message : 'Failed to update property'
  }
}

const goBack = () => {
  const propertyId = getPropertyId()
  router.push(`/property/${propertyId}`)
}

// Load data on mount
onMounted(async () => {
  console.log('🎯 UpdatePropertyView mounted')
  console.log('📍 Route params:', route.params)
  await loadPropertyData()
})
</script>