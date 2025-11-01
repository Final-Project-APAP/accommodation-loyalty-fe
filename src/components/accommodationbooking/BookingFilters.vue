<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'

// Props
interface Props {
  loading?: boolean
  initialFilters?: {
    status?: number
    search?: string
  }
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  initialFilters: () => ({ status: -1, search: '' })
})

// Emits
const emit = defineEmits<{
  'filter-change': [filters: { status?: number; search?: string }]
  'clear-filters': []
}>()

// Local state
const localFilters = ref({
  status: props.initialFilters.status ?? -1,
  search: props.initialFilters.search ?? ''
})

// Debounce timer for search
let debounceTimer: NodeJS.Timeout | null = null

// Computed
const hasActiveFilters = computed(() => {
  return localFilters.value.status !== -1 || localFilters.value.search.trim() !== ''
})

// Methods - ✅ Fix kondisi status seperti property
const handleFilterChange = () => {
  const filters: { status?: number; search?: string } = {}
  
  // ✅ Status filter - ubah kondisi jadi !== -1 (sama seperti property)
  if (localFilters.value.status !== -1) {
    filters.status = Number(localFilters.value.status)
  }
  
  // ✅ Search filter
  if (localFilters.value.search && localFilters.value.search.trim()) {
    filters.search = localFilters.value.search.trim()
  }
  
  console.log('🔍 Emitting filter change:', filters)
  emit('filter-change', filters)
}

// ✅ Simplified debounce - sama seperti property
const debounceFilterChange = () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
  
  debounceTimer = setTimeout(() => {
    handleFilterChange()
  }, 500) // ✅ 500ms sama seperti property
}

const handleApplyFilters = () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  handleFilterChange()
}

const handleClearFilters = () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  
  localFilters.value = {
    status: -1,
    search: ''
  }
  emit('clear-filters')
  emit('filter-change', {})
}

const clearStatusFilter = () => {
  localFilters.value.status = -1
  handleFilterChange()
}

const clearSearchFilter = () => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  
  localFilters.value.search = ''
  handleFilterChange()
}

const getStatusDisplayName = (status: number): string => {
  switch (status) {
    case 0: return 'Waiting for Payment'
    case 1: return 'Payment Confirmed'
    case 2: return 'Cancelled'
    case 3: return 'Done'
    case 4: return 'Request Refund'
    default: return 'Unknown'
  }
}

// Watch for external filter changes
watch(() => props.initialFilters, (newFilters) => {
  localFilters.value = {
    status: newFilters.status ?? -1,
    search: newFilters.search ?? ''
  }
}, { deep: true })

// Cleanup
onUnmounted(() => {
  if (debounceTimer) {
    clearTimeout(debounceTimer)
  }
})
</script>

<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
    <div class="flex flex-col lg:flex-row gap-4 items-start lg:items-end">
      <!-- Status Filter -->
      <div class="flex-1 min-w-0">
        <label for="status-filter" class="block text-sm font-medium text-gray-700 mb-2">
          Filter by Status
        </label>
        <select
          id="status-filter"
          v-model="localFilters.status"
          @change="handleFilterChange"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
        >
          <option :value="-1">All Status</option>
          <option :value="0">Waiting for Payment</option>
          <option :value="1">Payment Confirmed</option>
          <option :value="2">Cancelled</option>
          <option :value="3">Done</option>
          <option :value="4">Request Refund</option>
        </select>
      </div>

      <!-- Search Filter -->
      <div class="flex-1 min-w-0">
        <label for="search-filter" class="block text-sm font-medium text-gray-700 mb-2">
          Search Bookings
        </label>
        <div class="relative">
          <input
            id="search-filter"
            v-model="localFilters.search"
            @input="debounceFilterChange"
            @keyup.enter="handleApplyFilters"
            type="text"
            placeholder="Search by Booking ID, Property, Room..."
            class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
          >
          <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg class="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="flex gap-2">
        <button
          @click="handleClearFilters"
          :disabled="!hasActiveFilters"
          class="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
        >
          Clear
        </button>
        <button
          @click="handleApplyFilters"
          :disabled="loading"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <span v-if="loading" class="flex items-center">
            <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Searching...
          </span>
          <span v-else>Search</span>
        </button>
      </div>
    </div>

    <!-- Active Filters Display -->
    <div v-if="hasActiveFilters" class="mt-4 flex flex-wrap gap-2">
      <span class="text-sm text-gray-600">Active filters:</span>
      
      <span v-if="localFilters.status !== -1" class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
        Status: {{ getStatusDisplayName(localFilters.status) }}
        <button
          @click="clearStatusFilter"
          class="ml-2 text-blue-600 hover:text-blue-800"
        >
          <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
          </svg>
        </button>
      </span>

      <span v-if="localFilters.search.trim()" class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
        Search: "{{ localFilters.search.trim() }}"
        <button
          @click="clearSearchFilter"
          class="ml-2 text-green-600 hover:text-green-800"
        >
          <svg class="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
          </svg>
        </button>
      </span>
    </div>
  </div>
</template>