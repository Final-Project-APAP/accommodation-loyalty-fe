<!-- filepath: c:\Users\rsula\Documents\Kuliah\APAP\tugas-individu\accommodation-2306222771-fe\src\components\views\property\UpdatePropertyView.vue -->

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

      <!-- ✅ Fix: Use submit-update event instead of submit -->
      <PropertyForm
        v-else-if="propertyData"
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
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { usePropertyStore } from '@/components/stores/property/property.store'
import type { UpdatePropertyRequest, PropertyDetailUpdateResponse } from '@/components/interfaces/property.interface'

import PropertyForm from '@/components/property/PropertyForm.vue'

// Props
const props = defineProps<{
  id?: string
}>()

// Router
const router = useRouter()
const route = useRoute()

// Stores
const propertyStore = usePropertyStore()

// Reactive data
const error = ref<string>('')
const propertyData = ref<PropertyDetailUpdateResponse | null>(null)
const form = ref<UpdatePropertyRequest>({
  propertyId: '',
  propertyName: '',
  address: '',
  description: '',
  roomTypes: []
})

// Get property ID from route
const getPropertyId = (): string => {
  return props.id || route.params.id as string
}

// Load property data for editing
const loadPropertyData = async () => {
  try {
    error.value = ''
    const propertyId = getPropertyId()
    console.log('🚀 Loading property data for update:', propertyId)
    
    const data = await propertyStore.fetchPropertyDetailForUpdate(propertyId)
    propertyData.value = data
    
    console.log('📝 Property data loaded:', data)
    
  } catch (err) {
    console.error('❌ Error loading property data:', err)
    error.value = err instanceof Error ? err.message : 'Failed to load property data'
  }
}

// ✅ Fix: Remove watcher to prevent infinite loop
// Watch for property data changes and populate form
watch(propertyData, (newProperty) => {
  if (newProperty) {
    console.log('📝 Populating form with property data:', newProperty)
    
    // ✅ Set form data only once when property data is loaded
    const newForm = {
      propertyId: newProperty.propertyId || '',
      propertyName: newProperty.propertyName || '',
      address: newProperty.address || '',
      description: newProperty.description || '',
      roomTypes: (newProperty.roomTypes || []).map(rt => ({
        roomTypeId: rt.roomTypeId || '',
        price: rt.price || 0,
        description: rt.description || '',
        capacity: rt.capacity || 1,
        facility: rt.facility || ''
      }))
    }
    
    // Only update if it's actually different
    if (JSON.stringify(form.value) !== JSON.stringify(newForm)) {
      form.value = newForm
      console.log('📝 Form populated with room types:', form.value.roomTypes.length)
    }
  }
}, { immediate: true })

// ✅ Fix: Proper type for handleSubmit
const handleSubmit = async (data: UpdatePropertyRequest) => {
  try {
    error.value = ''
    
    console.log('🚀 Updating property:', data)
    
    const result = await propertyStore.updatePropertyWithRoomTypes(data)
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
  await loadPropertyData()
})
</script>