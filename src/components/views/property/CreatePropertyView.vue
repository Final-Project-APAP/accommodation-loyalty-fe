<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-4">
          <div class="flex items-center space-x-4">
            <h1 class="text-2xl font-bold text-gray-900">TravelAPAP</h1>
          </div>
          <nav class="flex space-x-6">
            <RouterLink to="/property" 
              class="text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
              Property
            </RouterLink>
            <RouterLink to="/bookings" 
              class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
              Bookings
            </RouterLink>
            <RouterLink to="/" 
              class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors">
              Statistics
            </RouterLink>
          </nav>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="bg-white rounded-lg shadow-sm p-8">
        <h1 class="text-3xl font-bold text-blue-600 mb-8">Add New Property</h1>

        <!-- Error Display -->
        <div v-if="error" class="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <div class="flex items-center">
            <svg class="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
            </svg>
            <span class="text-red-800">{{ error }}</span>
          </div>
        </div>

        <form @submit.prevent="submitForm" class="space-y-6">
          <!-- Property Basic Info -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Property Name -->
            <div>
              <label for="propertyName" class="block text-sm font-medium text-gray-700 mb-1">
                Property Name <span class="text-red-500">*</span>
              </label>
              <input
                id="propertyName"
                v-model="form.propertyName"
                type="text"
                required
                maxlength="100"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter property name"
              >
            </div>

            <!-- Type -->
            <div>
              <label for="type" class="block text-sm font-medium text-gray-700 mb-1">
                Type <span class="text-red-500">*</span>
              </label>
              <select
                id="type"
                v-model="form.type"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Type</option>
                <option value="1">Hotel</option>
                <option value="2">Villa</option>
                <option value="3">Apartment</option>
              </select>
            </div>

            <!-- ✅ Province - Use Code for UI, Convert to Integer for Backend -->
            <div>
              <label for="province" class="block text-sm font-medium text-gray-700 mb-1">
                Province <span class="text-red-500">*</span>
              </label>
              <select
                id="province"
                v-model="selectedProvinceCode"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                :disabled="provinceStore.loading"
              >
                <option value="">{{ provinceStore.loading ? 'Loading provinces...' : 'Select Province' }}</option>
                <option 
                  v-for="province in provinceStore.sortedProvinces" 
                  :key="province.code" 
                  :value="province.code"
                >
                  {{ province.name }}
                </option>
              </select>
              <!-- ✅ Show selected province info -->
              <div v-if="selectedProvinceCode && !provinceStore.loading" class="text-xs text-green-600 mt-1">
                Selected: {{ getSelectedProvinceName() }} (Code: {{ selectedProvinceCode }}, ID: {{ form.province }})
              </div>
              <!-- Loading/error states -->
              <div v-if="provinceStore.loading" class="text-xs text-blue-500 mt-1">
                Loading provinces from API...
              </div>
              <div v-else-if="provinceStore.error" class="text-xs text-red-500 mt-1">
                {{ provinceStore.error }} (Using fallback data)
              </div>
            </div>

            <!-- Owner Name -->
            <div>
              <label for="ownerName" class="block text-sm font-medium text-gray-700 mb-1">
                Owner Name <span class="text-red-500">*</span>
              </label>
              <input
                id="ownerName"
                v-model="form.ownerName"
                type="text"
                required
                maxlength="100"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter owner name"
              >
            </div>

            <!-- Owner ID -->
            <div>
              <label for="ownerId" class="block text-sm font-medium text-gray-700 mb-1">
                Owner ID (UUID) <span class="text-red-500">*</span>
              </label>
              <input
                id="ownerId"
                v-model="form.ownerId"
                type="text"
                required
                pattern="[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. 123e4567-e89b-12d3-a456-426614174000"
              >
              <button
                type="button"
                @click="generateUUID"
                class="mt-1 text-sm text-blue-600 hover:text-blue-800"
              >
                Generate UUID
              </button>
            </div>
          </div>

          <!-- Address -->
          <div>
            <label for="address" class="block text-sm font-medium text-gray-700 mb-1">
              Address <span class="text-red-500">*</span>
            </label>
            <textarea
              id="address"
              v-model="form.address"
              required
              maxlength="255"
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter complete address"
            ></textarea>
          </div>

          <!-- Description -->
          <div>
            <label for="description" class="block text-sm font-medium text-gray-700 mb-1">
              Description <span class="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              v-model="form.description"
              required
              maxlength="500"
              rows="4"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter property description"
            ></textarea>
          </div>

          <!-- Room Types Section -->
          <div class="border-t pt-6">
            <div class="flex justify-between items-center mb-6">
              <h2 class="text-xl font-bold text-gray-900">Room Types</h2>
              <button
                type="button"
                @click="addRoomType"
                :disabled="!form.type"
                class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                :title="!form.type ? 'Please select property type first' : ''"
              >
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                </svg>
                Add Room Type
              </button>
            </div>

            <!-- Info Message when no property type selected -->
            <div v-if="!form.type" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div class="flex items-center">
                <svg class="w-5 h-5 text-yellow-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                </svg>
                <span class="text-yellow-800">Please select a property type first to see available room type options.</span>
              </div>
            </div>

            <!-- Room Type Forms -->
            <div v-if="form.type" class="space-y-6">
              <div
                v-for="(roomType, index) in form.roomTypes"
                :key="index"
                class="bg-blue-50 rounded-lg p-6 relative"
              >
                <!-- Remove Button -->
                <button
                  v-if="form.roomTypes.length > 1"
                  type="button"
                  @click="removeRoomType(index)"
                  class="absolute top-4 right-4 text-red-600 hover:text-red-800"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                  </svg>
                </button>

                <h3 class="text-lg font-semibold text-gray-900 mb-4">
                  Room Type {{ index + 1 }}
                  <span v-if="form.roomTypes.length > 1" class="text-red-600 text-sm ml-2">Remove</span>
                </h3>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <!-- ✅ Room Type Name - Dynamic Dropdown -->
                  <div>
                    <label :for="`roomTypeName_${index}`" class="block text-sm font-medium text-gray-700 mb-1">
                      Name <span class="text-red-500">*</span>
                    </label>
                    <select
                      :id="`roomTypeName_${index}`"
                      v-model="roomType.name"
                      required
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Room Type</option>
                      <option 
                        v-for="roomTypeName in availableRoomTypeNames" 
                        :key="roomTypeName" 
                        :value="roomTypeName"
                      >
                        {{ roomTypeName }}
                      </option>
                    </select>
                    <!-- ✅ Show property type info -->
                    <p class="text-xs text-gray-500 mt-1">
                      Available for {{ getPropertyTypeDisplayName(form.type) }}
                    </p>
                  </div>

                  <!-- Facility -->
                  <div>
                    <label :for="`facility_${index}`" class="block text-sm font-medium text-gray-700 mb-1">
                      Facility <span class="text-red-500">*</span>
                    </label>
                    <input
                      :id="`facility_${index}`"
                      v-model="roomType.facility"
                      type="text"
                      required
                      maxlength="255"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter room facilities"
                    >
                  </div>

                  <!-- Capacity -->
                  <div>
                    <label :for="`capacity_${index}`" class="block text-sm font-medium text-gray-700 mb-1">
                      Capacity <span class="text-red-500">*</span>
                    </label>
                    <input
                      :id="`capacity_${index}`"
                      v-model.number="roomType.capacity"
                      type="number"
                      required
                      min="1"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Number of guests"
                    >
                  </div>

                  <!-- Price -->
                  <div>
                    <label :for="`price_${index}`" class="block text-sm font-medium text-gray-700 mb-1">
                      Price <span class="text-red-500">*</span>
                    </label>
                    <input
                      :id="`price_${index}`"
                      v-model.number="roomType.price"
                      type="number"
                      required
                      min="1"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Price per night"
                    >
                  </div>

                  <!-- Floor -->
                  <div>
                    <label :for="`floor_${index}`" class="block text-sm font-medium text-gray-700 mb-1">
                      Floor <span class="text-red-500">*</span>
                    </label>
                    <input
                      :id="`floor_${index}`"
                      v-model.number="roomType.floor"
                      type="number"
                      required
                      min="1"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Floor number"
                    >
                  </div>

                  <!-- Unit -->
                  <div>
                    <label :for="`unit_${index}`" class="block text-sm font-medium text-gray-700 mb-1">
                      Unit <span class="text-red-500">*</span>
                    </label>
                    <input
                      :id="`unit_${index}`"
                      v-model.number="roomType.unit"
                      type="number"
                      required
                      min="1"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Number of units"
                    >
                  </div>
                </div>

                <!-- Description -->
                <div class="mt-4">
                  <label :for="`description_${index}`" class="block text-sm font-medium text-gray-700 mb-1">
                    Description <span class="text-red-500">*</span>
                  </label>
                  <textarea
                    :id="`description_${index}`"
                    v-model="roomType.description"
                    required
                    maxlength="500"
                    rows="3"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter room type description"
                  ></textarea>
                </div>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex justify-between pt-6">
            <button
              type="button"
              @click="goBack"
              class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
            >
              Back
            </button>

            <div class="flex space-x-4">
              <button
                type="button"
                @click="addRoomType"
                :disabled="!form.type"
                class="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Type
              </button>

              <button
                type="submit"
                :disabled="propertyStore.loading || !isFormValid"
                class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {{ propertyStore.loading ? 'Saving...' : 'Save' }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { usePropertyStore } from '@/components/stores/property/property.store'
import { useProvinceStore } from '@/components/stores/province/province.store'
import type { CreatePropertyRequest, CreateRoomTypeInPropertyRequest } from '@/components/interfaces/property.interface'
import { ROOM_TYPE_OPTIONS } from '@/components/interfaces/property.interface'

// Router
const router = useRouter()

// Stores
const propertyStore = usePropertyStore()
const provinceStore = useProvinceStore()

// Reactive data
const error = ref<string>('')
const selectedProvinceCode = ref<string>('') // ✅ Separate reactive for province code

// ✅ Form data with province as integer
const form = ref<CreatePropertyRequest>({
  propertyName: '',
  type: 0,
  address: '',
  province: 0, // ✅ Keep as integer for backend
  description: '',
  ownerName: '',
  ownerId: '',
  roomTypes: []
})

// ✅ Watch province code changes and convert to integer
watch(selectedProvinceCode, (newCode) => {
  if (newCode) {
    const provinceInt = provinceStore.getProvinceIntegerByCode(newCode)
    if (provinceInt !== null) {
      form.value.province = provinceInt
      console.log(`🗺️ Province selected: ${newCode} -> ${provinceInt}`)
    }
  } else {
    form.value.province = 0
  }
})

// Default room type template
const createDefaultRoomType = (): CreateRoomTypeInPropertyRequest => ({
  name: '',
  price: 0,
  description: '',
  capacity: 1,
  facility: '',
  floor: 1,
  unit: 1
})

// ✅ Get selected province name
const getSelectedProvinceName = (): string => {
  if (!selectedProvinceCode.value) return ''
  return provinceStore.getProvinceNameByCode(selectedProvinceCode.value)
}

// Computed for available room type names (tetap sama)
const availableRoomTypeNames = computed((): string[] => {
  if (!form.value.type || form.value.type === 0) return []
  
  const typeKey = form.value.type as keyof typeof ROOM_TYPE_OPTIONS
  const options = ROOM_TYPE_OPTIONS[typeKey]
  
  if (!options) return []
  
  return [...options] as string[]
})

// Watch property type changes (tetap sama)
watch(() => form.value.type, (newType, oldType) => {
  if (newType !== oldType && oldType !== 0) {
    form.value.roomTypes = []
    if (newType > 0) {
      form.value.roomTypes.push(createDefaultRoomType())
    }
  }
})

// ✅ Update form validation for province integer
const isFormValid = computed(() => {
  return form.value.propertyName.trim() !== '' &&
         form.value.type > 0 &&
         form.value.address.trim() !== '' &&
         form.value.province > 0 && // ✅ Validate province integer
         form.value.description.trim() !== '' &&
         form.value.ownerName.trim() !== '' &&
         form.value.ownerId.trim() !== '' &&
         form.value.roomTypes.length > 0 &&
         form.value.roomTypes.every(rt => 
           rt.name.trim() !== '' &&
           rt.facility.trim() !== '' &&
           rt.description.trim() !== '' &&
           rt.capacity > 0 &&
           rt.price > 0 &&
           rt.floor > 0 &&
           rt.unit > 0
         )
})

// Add date formatting function
const formatDate = (dateString: string): string => {
  try {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }).format(date)
  } catch {
    return dateString
  }
}

// Functions tetap sama
const generateUUID = () => {
  form.value.ownerId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

const addRoomType = () => {
  if (form.value.type > 0) {
    form.value.roomTypes.push(createDefaultRoomType())
  }
}

const removeRoomType = (index: number) => {
  if (form.value.roomTypes.length > 1) {
    form.value.roomTypes.splice(index, 1)
  }
}

const getPropertyTypeDisplayName = (type: number): string => {
  switch (type) {
    case 1: return 'Hotel'
    case 2: return 'Villa'
    case 3: return 'Apartment'
    default: return 'Unknown'
  }
}

const goBack = () => {
  router.push('/property')
}

const submitForm = async () => {
  try {
    error.value = ''
    
    // Validate form
    if (!isFormValid.value) {
      error.value = 'Please fill in all required fields'
      return
    }

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(form.value.ownerId)) {
      error.value = 'Invalid UUID format for Owner ID'
      return
    }

    // ✅ Validate province selection with better error
    if (!selectedProvinceCode.value || form.value.province === 0) {
      error.value = 'Please select a valid province'
      return
    }

    // Validate room type names
    const allowedNames = availableRoomTypeNames.value
    
    if (allowedNames.length === 0) {
      error.value = 'Please select a valid property type first'
      return
    }
    
    const invalidRoomTypes = form.value.roomTypes.filter(rt => {
      const isValid = allowedNames.includes(rt.name)
      return !isValid
    })
    
    if (invalidRoomTypes.length > 0) {
      const invalidNames = invalidRoomTypes.map(rt => rt.name).join(', ')
      error.value = `Invalid room type names for ${getPropertyTypeDisplayName(form.value.type)}: ${invalidNames}. Please select from the dropdown.`
      return
    }

    console.log('🚀 Submitting property creation:', {
      ...form.value,
      provinceName: getSelectedProvinceName(),
      provinceCode: selectedProvinceCode.value
    })

    // Create property (form.value already has integer province)
    await propertyStore.createProperty(form.value)
    
    console.log('✅ Property created successfully')
    
    // Redirect to property list
    router.push('/property')
    
  } catch (err) {
    console.error('❌ Error creating property:', err)
    error.value = err instanceof Error ? err.message : 'Failed to create property'
  }
}

// Load provinces on mount
onMounted(async () => {
  try {
    await provinceStore.fetchProvinces()
  } catch (err) {
    console.warn('⚠️ Failed to load provinces from API, using fallback data')
  }
})
</script>

<style scoped>
/* Additional custom styles if needed */
</style>