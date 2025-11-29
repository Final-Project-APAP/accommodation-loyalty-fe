<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- ✅ Add Property Button - Only show for accommodation_owner -->
      <div v-if="isAccommodationOwner || isSuperAdmin" class="flex justify-between items-center mb-6">
        <RouterLink to="/property/create">
          <button class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            Add Property
          </button>
        </RouterLink>
      </div>

      <PropertyFilter
        v-model="filters"
        @apply="handleApplyFilters"
        @reset="handleResetFilters"
      />

      <!-- Loading State -->
      <div v-if="propertyStore.loading" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span class="ml-4 text-lg text-gray-600">Loading properties...</span>
      </div>

      <div v-else-if="propertyStore.error && !isEmptyState" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-center">
          <svg class="w-6 h-6 text-red-400 mr-3" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
          </svg>
          <div>
            <h3 class="text-red-800 font-medium">Error Loading Properties</h3>
            <p class="text-red-700 mt-1">{{ propertyStore.error }}</p>
          </div>
        </div>
        <button 
          @click="loadProperties" 
          class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>

      <div v-else-if="isEmptyState" class="text-center py-20">
        <svg class="w-24 h-24 text-gray-300 mx-auto mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
        </svg>
        
        <div v-if="hasActiveFilters">
          <h3 class="text-xl font-semibold text-gray-900 mb-3">No Properties Match Your Filters</h3>
          <p class="text-gray-600 mb-6 max-w-md mx-auto">
            Try adjusting your search criteria or removing some filters to see more results.
          </p>
          <div class="flex flex-col sm:flex-row gap-3 justify-center">
            <button 
              @click="handleResetFilters"
              class="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors inline-flex items-center justify-center"
            >
              <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Clear Filters
            </button>
            <RouterLink v-if="isAccommodationOwner || isSuperAdmin" to="/property/create">
              <button class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center justify-center">
                <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                </svg>
                Add New Property
              </button>
            </RouterLink>
          </div>
        </div>
        
        <div v-else>
          <h3 class="text-xl font-semibold text-gray-900 mb-3">
            {{ isAccommodationOwner || isSuperAdmin ? 'No Properties Yet' : 'Browse Properties' }}
          </h3>
          <p class="text-gray-600 mb-6 max-w-md mx-auto">
            {{ isAccommodationOwner || isSuperAdmin
              ? 'Get started by creating your first property. You can add hotels, villas, or apartments to your portfolio.'
              : 'View available properties in our catalog.' 
            }}
          </p>
          <RouterLink v-if="isAccommodationOwner || isSuperAdmin" to="/property/create">
            <button class="px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center justify-center text-lg font-medium">
              <svg class="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
              </svg>
              Create Your First Property
            </button>
          </RouterLink>
        </div>
      </div>

      <div v-else-if="propertyStore.properties.length > 0" class="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Rooms</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr v-for="property in propertyStore.properties" :key="property.propertyId" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {{ property.propertyId }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ property.name }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        :class="getTypeColorClass(property.type)">
                    {{ propertyStore.getTypeDisplayName(property.type) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                        :class="getStatusColorClass(property.activeStatus)">
                    <span class="w-2 h-2 rounded-full mr-1.5"
                          :class="property.activeStatus === 1 ? 'bg-green-400' : 'bg-red-400'"></span>
                    {{ propertyStore.getStatusDisplayName(property.activeStatus) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {{ property.totalRoom }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div class="flex space-x-2">
                    <!-- Detail Button -->
                    <RouterLink :to="`/property/${property.propertyId}`">
                      <button class="px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                        Detail
                      </button>
                    </RouterLink>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { usePropertyStore } from '@/stores/property/property.store'
import { useProvinceStore } from '@/stores/province/province.store'

// Components
import PropertyFilter from '@/components/property/PropertyFilter.vue'
import DeletePropertyButton from '@/components/property/DeletePropertyButton.vue'

// ✅ ADD: PropertyFilters interface
interface PropertyFilters {
  search: string
  type: string
  province: string
  status: string
}

// Stores
const authStore = useAuthStore()
const propertyStore = usePropertyStore()
const provinceStore = useProvinceStore()

// Reactive data
const filters = ref<PropertyFilters>({
  search: '',
  type: '',
  province: '',
  status: ''
})

// ✅ Check if user is accommodation_owner
const isAccommodationOwner = computed(() => {
  console.log('🔍 Checking role:', authStore.user?.role)
  return authStore.isAuthenticated && authStore.user?.role === 'ACCOMMODATION_OWNER'
})

const isSuperAdmin = computed(() => {
  console.log('🔍 Checking role:', authStore.user?.role)
  return authStore.isAuthenticated && authStore.user?.role === 'SUPERADMIN'
})

// ✅ Computed properties for better state management
const isEmptyState = computed(() => {
  return !propertyStore.loading && 
         !propertyStore.error && 
         propertyStore.properties.length === 0
})

const hasActiveFilters = computed(() => {
  return filters.value.search.trim() !== '' ||
         filters.value.type !== '' ||
         filters.value.status !== '' ||
         filters.value.province !== ''
})

// Load properties with filters
const loadProperties = async () => {
  try {
    const filterParams: any = {}
    
    console.log('🔍 Raw filters from UI:', filters.value)
    
    // ✅ Fix: Parse type filter
    if (filters.value.type && filters.value.type !== '') {
      filterParams.type = parseInt(filters.value.type)
      console.log('🏷️ Type filter:', filterParams.type)
    }
    
    // ✅ Fix: Parse activeStatus filter
    if (filters.value.status && filters.value.status !== '') {
      filterParams.activeStatus = parseInt(filters.value.status)
      console.log('🔍 ActiveStatus filter:', filterParams.activeStatus, 'from string:', filters.value.status)
      
      // ✅ Extra validation
      if (filterParams.activeStatus !== 0 && filterParams.activeStatus !== 1) {
        console.error('❌ Invalid status value:', filterParams.activeStatus)
      }
    }
    
    // ✅ Fix: Parse search filter
    if (filters.value.search && filters.value.search.trim()) {
      filterParams.search = filters.value.search.trim()
      console.log('🔍 Search filter:', filterParams.search)
    }

    // ✅ Fix: Pass province parameter
    if (filters.value.province && filters.value.province !== '') {
      filterParams.province = filters.value.province
      console.log('🌏 Province filter:', filterParams.province)
    }

    console.log('🚀 Final filter params being sent to API:', filterParams)
    
    // Clear previous error state
    propertyStore.clearError()
    
    const result = await propertyStore.fetchAllProperties(filterParams)
    
    console.log('📊 API returned properties:', {
      count: result?.length || 0,
      properties: result?.map(p => ({ id: p.propertyId, status: p.activeStatus }))
    })
    
  } catch (error) {
    console.error('❌ Error loading properties:', error)
  }
}

// Filter handlers
const handleApplyFilters = async (appliedFilters: PropertyFilters) => {
  try {
    console.log('✅ Applying filters:', appliedFilters)
    
    // Update local filters
    filters.value = { ...appliedFilters }
    
    await propertyStore.fetchAllProperties({
      type: appliedFilters.type ? parseInt(appliedFilters.type) : undefined,
      activeStatus: appliedFilters.status ? parseInt(appliedFilters.status) : undefined,
      search: appliedFilters.search || undefined,
      province: appliedFilters.province || undefined
    })
  } catch (err) {
    console.error('❌ Error applying filters:', err)
  }
}

const handleResetFilters = () => {
  console.log('🗑️ Resetting filters')
  filters.value = {
    search: '',
    type: '',
    province: '',
    status: ''
  }
  loadProperties()
}

// Delete handler
const handleDeleteProperty = async (propertyId: string) => {
  try {
    console.log('🗑️ Deleting property:', propertyId)
    await propertyStore.deleteProperty(propertyId)
    console.log('✅ Property deleted successfully')
    
    // Reload properties
    await loadProperties()
    
  } catch (err) {
    console.error('❌ Error deleting property:', err)
  }
}

// Utility functions
const getProvinceName = (provinceInt: number): string => {
  return provinceStore.getProvinceNameByInteger(provinceInt)
}

const getTypeColorClass = (type: number): string => {
  const typeClasses = {
    1: 'bg-blue-100 text-blue-800',    // Hotel
    2: 'bg-green-100 text-green-800',  // Villa  
    3: 'bg-purple-100 text-purple-800' // Apartment
  }
  return typeClasses[type as keyof typeof typeClasses] || 'bg-gray-100 text-gray-800'
}

const getStatusColorClass = (status: number): string => {
  return status === 1 
    ? 'bg-green-100 text-green-800'  // Active
    : 'bg-red-100 text-red-800'      // Inactive
}

// Load data on mount
onMounted(async () => {
  console.log('🚀 PropertyView mounted')
  console.log('👤 User role:', authStore.user?.role)
  
  // Load provinces first
  try {
    await provinceStore.fetchProvinces()
  } catch (err) {
    console.warn('⚠️ Failed to load provinces from API, using fallback data')
  }
  
  // Then load properties
  await loadProperties()
})
</script>

<style scoped>
/* Additional custom styles if needed */
</style>