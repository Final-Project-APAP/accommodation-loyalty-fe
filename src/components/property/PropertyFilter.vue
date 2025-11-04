<template>
  <div class="bg-white rounded-lg shadow-sm p-6 mb-6">
    <h3 class="text-lg font-semibold text-gray-900 mb-4">Filter Properties</h3>
    
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <!-- Search Input -->
      <VInput
        id="search"
        v-model="localFilters.search"
        label="Search"
        placeholder="Search by name..."
      />

      <!-- Type Filter -->
      <VSelect
        id="type"
        v-model="localFilters.type"
        label="Type"
      >
        <option value="">All Types</option>
        <option value="1">Hotel</option>
        <option value="2">Villa</option>
        <option value="3">Apartment</option>
      </VSelect>

      <!-- Status Filter -->
      <VSelect
        id="status"
        v-model="localFilters.status"
        label="Status"
      >
        <option value="">All Status</option>
        <option value="1">Active</option>
        <option value="0">Inactive</option>
      </VSelect>
    </div>

    <!-- Action Buttons -->
    <div class="flex justify-between items-center mt-6">
      <button
        @click="clearFilters"
        class="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
      >
        Clear Filters
      </button>

      <div class="flex space-x-3">
        <button
          @click="applyFilters"
          class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Apply Filters
        </button>
        
        <button
          @click="resetFilters"
          class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          Reset
        </button>
      </div>
    </div>

    <!-- Enhanced Filter Summary dengan debug info -->
    <div v-if="hasActiveFilters" class="mt-4 p-3 bg-blue-50 rounded-lg">
      <div class="flex flex-wrap gap-2 items-center">
        <span class="text-sm text-blue-800 font-medium">Active filters:</span>
        
        <!-- Search Filter Badge -->
        <span v-if="localFilters.search.trim()" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
          Search: {{ localFilters.search }}
          <button @click="clearSearchFilter" class="ml-1 text-blue-600 hover:text-blue-800 font-bold">×</button>
        </span>
        
        <!-- Type Filter Badge -->
        <span v-if="localFilters.type" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
          Type: {{ getTypeDisplayName(localFilters.type) }}
          <button @click="clearTypeFilter" class="ml-1 text-blue-600 hover:text-blue-800 font-bold">×</button>
        </span>
        
        <!-- Status Filter Badge -->
        <span v-if="localFilters.status !== ''" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
          Status: {{ getStatusDisplayName(localFilters.status) }}
          <button @click="clearStatusFilter" class="ml-1 text-blue-600 hover:text-blue-800 font-bold">×</button>
        </span>
      </div>

      <!-- Debug info (hapus setelah fix) -->
      <div class="mt-2 text-xs text-gray-500" v-if="false">
        Debug - Status: "{{ localFilters.status }}" ({{ typeof localFilters.status }})
        hasActiveFilters: {{ hasActiveFilters }}
      </div>
    </div>

    <!-- Debug console log (hapus setelah fix) -->
    <div v-if="false" class="mt-2 text-xs text-gray-400">
      {{ JSON.stringify(localFilters, null, 2) }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useProvinceStore } from '@/components/stores/province/province.store'

// Components
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'

// Types
interface PropertyFilters {
  search: string
  type: string
  province: number
  provinceCode: string
  status: string
}

// Props
interface Props {
  modelValue?: PropertyFilters
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => ({
    search: '',
    type: '',
    province: 0,
    provinceCode: '',
    status: ''
  })
})

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: PropertyFilters]
  'apply': [filters: PropertyFilters]
  'reset': []
}>()

// Store
const provinceStore = useProvinceStore()

// Reactive data
const localFilters = ref<PropertyFilters>({ ...props.modelValue })

// Watch for external changes
watch(() => props.modelValue, (newVal) => {
  localFilters.value = { ...newVal }
}, { deep: true })

// Watch for local changes
watch(localFilters, (newVal) => {
  emit('update:modelValue', { ...newVal })
}, { deep: true })

// Computed
const hasActiveFilters = computed(() => {
  console.log('🔍 Checking active filters:', {
    search: localFilters.value.search,
    type: localFilters.value.type,
    status: localFilters.value.status,
    provinceCode: localFilters.value.provinceCode
  })

  const hasSearch = localFilters.value.search.trim() !== ''
  const hasType = localFilters.value.type !== ''
  const hasStatus = localFilters.value.status !== '' // "0" !== '' = true
  const hasProvince = localFilters.value.provinceCode !== ''

  console.log('🔍 Filter status:', {
    hasSearch,
    hasType,
    hasStatus,
    hasProvince,
    statusValue: localFilters.value.status,
    statusType: typeof localFilters.value.status
  })

  return hasSearch || hasType || hasStatus || hasProvince
})

// Methods
const applyFilters = () => {
  console.log('✅ Applying filters:', localFilters.value)
  emit('apply', { ...localFilters.value })
}

const resetFilters = () => {
  console.log('🔄 Resetting filters')
  localFilters.value = {
    search: '',
    type: '',
    province: 0,
    provinceCode: '',
    status: ''
  }
  emit('reset')
}

const clearFilters = () => {
  console.log('🧹 Clearing filters')
  resetFilters()
  applyFilters()
}

const clearProvinceFilter = () => {
  localFilters.value.provinceCode = ''
  localFilters.value.province = 0
}

// Enhanced individual filter clear methods
const clearSearchFilter = () => {
  localFilters.value.search = ''
  console.log('🧹 Cleared search filter')
}

const clearTypeFilter = () => {
  localFilters.value.type = ''
  console.log('🧹 Cleared type filter')
}

const clearStatusFilter = () => {
  localFilters.value.status = ''
  console.log('🧹 Cleared status filter')
}

const getTypeDisplayName = (type: string): string => {
  switch (type) {
    case '1': return 'Hotel'
    case '2': return 'Villa'
    case '3': return 'Apartment'
    default: return type
  }
}

const getProvinceDisplayName = (code: string): string => {
  return provinceStore.getProvinceNameByCode(code)
}

const getStatusDisplayName = (status: string): string => {
  switch (status) {
    case '1': return 'Active'
    case '0': return 'Inactive' // Pastikan ini return "Inactive"
    default: return status
  }
}
</script>