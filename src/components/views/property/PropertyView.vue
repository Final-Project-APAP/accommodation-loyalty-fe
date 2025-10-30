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
            <span class="text-sm font-medium text-blue-600">Properties</span>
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
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Controls -->
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <RouterLink to="/property/create">
          <button class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
            </svg>
            Add Property
          </button>
        </RouterLink>

        <!-- Filters -->
        <div class="flex flex-wrap gap-4">
          <!-- Type Filter -->
          <select 
            v-model="filters.type" 
            @change="handleFilterChange"
            class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Types</option>
            <option value="1">Hotel</option>
            <option value="2">Villa</option>
            <option value="3">Apartment</option>
          </select>

          <!-- Status Filter -->
          <select 
            v-model="filters.activeStatus" 
            @change="handleFilterChange"
            class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="1">Active</option>
            <option value="0">Inactive</option>
          </select>

          <!-- Search -->
          <input 
            v-model="filters.search" 
            @input="handleSearchChange"
            type="text" 
            placeholder="Search properties..."
            class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="propertyStore.loading" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span class="ml-4 text-lg text-gray-600">Loading properties...</span>
      </div>

      <!-- Error State -->
      <div v-else-if="propertyStore.error" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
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

      <!-- Properties Table -->
      <div v-else class="bg-white rounded-lg shadow-sm border overflow-hidden">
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
                  <RouterLink :to="`/property/${property.propertyId}`">
                    <button class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      Detail
                    </button>
                  </RouterLink>
                </td>
              </tr>
            </tbody>
          </table>

          <!-- Empty State -->
          <div v-if="propertyStore.properties.length === 0" class="text-center py-12">
            <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
            </svg>
            <h3 class="text-lg font-medium text-gray-900 mb-2">No Properties Found</h3>
            <p class="text-gray-600 mb-4">No properties match your current filters.</p>
            <RouterLink to="/property/create">
              <button class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Add First Property
              </button>
            </RouterLink>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { usePropertyStore } from '@/components/stores/property/property.store'

// Stores
const propertyStore = usePropertyStore()

// Reactive data
const filters = ref({
  type: '',
  activeStatus: '',
  search: ''
})

// Load properties
const loadProperties = async () => {
  const filterParams: any = {}
  
  if (filters.value.type) {
    filterParams.type = parseInt(filters.value.type)
  }
  if (filters.value.activeStatus) {
    filterParams.activeStatus = parseInt(filters.value.activeStatus)
  }
  if (filters.value.search.trim()) {
    filterParams.search = filters.value.search.trim()
  }

  await propertyStore.fetchAllProperties(filterParams)
}

// Handle filter changes
const handleFilterChange = () => {
  loadProperties()
}

let searchTimeout: NodeJS.Timeout
const handleSearchChange = () => {
  // Debounce search
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    loadProperties()
  }, 500)
}

// Utility functions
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
onMounted(() => {
  loadProperties()
})
</script>

<style scoped>
/* Additional custom styles if needed */
</style>