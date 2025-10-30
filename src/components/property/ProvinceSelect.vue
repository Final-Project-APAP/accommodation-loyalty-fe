<template>
  <div>
    <label for="province" class="block text-sm font-medium text-gray-700 mb-1">
      Province <span v-if="required" class="text-red-500">*</span>
    </label>
    <select
      id="province"
      v-model="selectedCode"
      :required="required"
      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
      :disabled="provinceStore.loading"
    >
      <option value="">{{ getLoadingText() }}</option>
      <option 
        v-for="province in provinceStore.sortedProvinces" 
        :key="province.code" 
        :value="province.code"
      >
        {{ province.name }}
      </option>
    </select>
    
    <!-- Status Messages -->
    <div v-if="selectedCode && !provinceStore.loading" class="text-xs text-green-600 mt-1">
      Selected: {{ getSelectedProvinceName() }} (Code: {{ selectedCode }}, ID: {{ provinceId }})
    </div>
    
    <div v-if="provinceStore.loading" class="text-xs text-blue-500 mt-1 flex items-center">
      <svg class="animate-spin -ml-1 mr-2 h-3 w-3 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      Loading provinces...
    </div>
    
    <div v-else-if="provinceStore.error" class="text-xs text-orange-600 mt-1">
      {{ provinceStore.error }} - Using fallback data ✓
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useProvinceStore } from '@/components/stores/province/province.store'

// Props
interface Props {
  selectedCode?: string
  provinceId?: number
  required?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  selectedCode: '',
  provinceId: 0,
  required: false
})

// Emits
const emit = defineEmits<{
  'update:selectedCode': [value: string]
  'update:provinceId': [value: number]
}>()

// Store
const provinceStore = useProvinceStore()

// Reactive data
const selectedCode = ref(props.selectedCode)

// Watch for external changes
watch(() => props.selectedCode, (newVal) => {
  selectedCode.value = newVal
})

// Watch for code changes and convert to integer
watch(selectedCode, (newCode) => {
  emit('update:selectedCode', newCode)
  
  if (newCode) {
    const provinceInt = provinceStore.getProvinceIntegerByCode(newCode)
    if (provinceInt !== null) {
      emit('update:provinceId', provinceInt)
    }
  } else {
    emit('update:provinceId', 0)
  }
})

// Computed
const provinceId = computed(() => {
  if (!selectedCode.value) return 0
  return provinceStore.getProvinceIntegerByCode(selectedCode.value) || 0
})

// Methods
const getLoadingText = (): string => {
  if (provinceStore.loading) {
    return 'Loading provinces...'
  } else if (provinceStore.error) {
    return 'Select Province (Using fallback data)'
  } else {
    return 'Select Province'
  }
}

const getSelectedProvinceName = (): string => {
  if (!selectedCode.value) return ''
  return provinceStore.getProvinceNameByCode(selectedCode.value)
}
</script>