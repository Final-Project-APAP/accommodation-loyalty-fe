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
      <div>
        <label for="status" class="block text-sm font-medium text-gray-700 mb-1">
          Status
        </label>
        <select
          id="status"
          v-model="localFilters.status"
          @change="() => { console.log('Status changed to:', localFilters.status) }"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Status</option>
          <option value="1">Active</option>
          <option value="0">Inactive</option>
        </select>
      </div>

      <!-- ✅ FIXED: Province Filter -->
      <div>
        <label for="province" class="block text-sm font-medium text-gray-700 mb-1">
          Province
        </label>
        <select
          id="province"
          v-model="localFilters.province"
          @change="handleProvinceChange"
          class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">All Provinces</option>
          <option 
            v-for="province in provinceStore.provinces" 
            :key="province.code"
            :value="province.code"
          >
            {{ province.name }}
          </option>
        </select>
      </div>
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

    <!-- Filter Summary -->
    <div v-if="hasActiveFilters" class="mt-4 p-3 bg-blue-50 rounded-lg">
      <div class="flex flex-wrap gap-2 items-center">
        <span class="text-sm text-blue-800 font-medium">Active filters:</span>
        
        <!-- Search Filter Badge -->
        <span v-if="localFilters.search !== ''" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
          Search: {{ localFilters.search }}
          <button @click="clearSearchFilter" class="ml-1 text-blue-600 hover:text-blue-800 font-bold">×</button>
        </span>

        <!-- Type Filter Badge -->
        <span v-if="localFilters.type !== ''" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
          Type: {{ getTypeDisplayName(localFilters.type) }}
          <button @click="clearTypeFilter" class="ml-1 text-blue-600 hover:text-blue-800 font-bold">×</button>
        </span>
        
        <!-- Status Filter Badge -->
        <span v-if="localFilters.status !== ''" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
          Status: {{ getStatusDisplayName(localFilters.status) }}
          <button @click="clearStatusFilter" class="ml-1 text-blue-600 hover:text-blue-800 font-bold">×</button>
        </span>

        <!-- ✅ FIXED: Province Filter Badge -->
        <span v-if="localFilters.province !== ''" class="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
          Province: {{ getProvinceDisplayName(localFilters.province) }}
          <button @click="clearProvinceFilter" class="ml-1 text-blue-600 hover:text-blue-800 font-bold">×</button>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useProvinceStore } from '@/stores/province/province.store'

// Components
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'

// Types
interface PropertyFilters {
  search: string
  type: string
  province: string  // ✅ CHANGED: Should be string (province code)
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
    province: '',  // ✅ CHANGED: Empty string, not 0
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

// ✅ FIXED: Load provinces on component mount
onMounted(async () => {
  try {
    if (provinceStore.provinces.length === 0) {
      console.log('🚀 Fetching provinces...')
      await provinceStore.fetchProvinces()
      console.log('✅ Provinces loaded:', provinceStore.provinces.length)
    }
  } catch (err) {
    console.error('❌ Error loading provinces:', err)
  }
})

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
  console.log('🔍 Filter Debug:', {
    search: `"${localFilters.value.search}"`,
    type: `"${localFilters.value.type}"`,
    status: `"${localFilters.value.status}"`,
    province: `"${localFilters.value.province}"`  // ✅ DEBUG province
  })

  const hasSearch = localFilters.value.search.trim() !== ''
  const hasType = localFilters.value.type !== ''
  const hasStatus = localFilters.value.status !== ''
  const hasProvince = localFilters.value.province !== ''  // ✅ FIXED: Check province string

  console.log('✅ Active filters check:', {
    hasSearch,
    hasType,
    hasStatus,
    hasProvince
  })

  return hasSearch || hasType || hasStatus || hasProvince
})

// Methods
// ✅ FIXED: Handle province change
const handleProvinceChange = () => {
  console.log('🌏 Province changed to:', {
    code: localFilters.value.province,
    name: getProvinceDisplayName(localFilters.value.province)
  })
}

const applyFilters = () => {
  console.log('✅ Applying filters with values:', {
    search: localFilters.value.search,
    type: localFilters.value.type,
    status: localFilters.value.status,
    province: localFilters.value.province  // ✅ Include province
  })
  emit('apply', { ...localFilters.value })
}

const resetFilters = () => {
  console.log('🔄 Resetting filters')
  localFilters.value = {
    search: '',
    type: '',
    province: '',  // ✅ FIXED: Empty string
    status: ''
  }
  emit('reset')
}

const clearFilters = () => {
  console.log('🧹 Clearing filters')
  resetFilters()
  applyFilters()
}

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

// ✅ FIXED: Clear province filter
const clearProvinceFilter = () => {
  localFilters.value.province = ''
  console.log('🧹 Cleared province filter')
}

const getTypeDisplayName = (type: string): string => {
  switch (type) {
    case '1': return 'Hotel'
    case '2': return 'Villa'
    case '3': return 'Apartment'
    default: return type
  }
}

// ✅ FIXED: Get province display name
const getProvinceDisplayName = (code: string): string => {
  if (!code) return 'All Provinces'
  const province = provinceStore.provinces.find(p => p.code === code)
  return province?.name || `Province ${code}`
}

const getStatusDisplayName = (status: string): string => {
  switch (status) {
    case '1': return 'Active'
    case '0': return 'Inactive'
    default: return status
  }
}
</script>