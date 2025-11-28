<template>
  <div>
    <label class="block text-sm font-medium text-gray-700 mb-2">
      Province
      <span v-if="required" class="text-red-500">*</span>
    </label>
    
    <select
      :value="selectedCode"
      @change="handleCodeChange(($event.target as HTMLSelectElement).value)"
      :required="required"
      class="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
    >
      <option value="">Select Province</option>
      <option 
        v-for="province in provinceStore.provinces" 
        :key="province.code"
        :value="province.code"
      >
        {{ province.name }}
      </option>
    </select>

    <!-- Debug -->
    <div class="text-xs text-gray-500 mt-1">
      Code: {{ selectedCode }} | Value: {{ modelValue }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useProvinceStore } from '@/components/stores/province/province.store'

interface Props {
  selectedCode?: string
  modelValue?: number
  required?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  selectedCode: '',
  modelValue: 0,
  required: false
})

const emit = defineEmits<{
  'update:selected-code': [value: string]
  'update:modelValue': [value: number]
}>()

const provinceStore = useProvinceStore()

const handleCodeChange = (newCode: string) => {
  console.log('🔄 Province select changed:', newCode)
  
  // Emit code change
  emit('update:selected-code', newCode)
  
  // Emit integer value change
  if (newCode) {
    const provinceInt = provinceStore.getProvinceIntegerByCode(newCode)
    console.log('📍 Converted to integer:', provinceInt)
    emit('update:modelValue', provinceInt || 0)
  } else {
    emit('update:modelValue', 0)
  }
}

onMounted(async () => {
  try {
    await provinceStore.fetchProvinces()
  } catch (err) {
    console.warn('⚠️ Failed to load provinces')
  }
})
</script>