<!-- filepath: c:\Users\rsula\Documents\Kuliah\APAP\tugas-individu\accommodation-2306222771-fe\src\components\property\UpdateRoomTypesSection.vue -->

<template>
  <div class="border-t pt-6">
    <h2 class="text-xl font-bold text-gray-900 mb-6">Room Types</h2>

    <div v-if="localRoomTypes.length === 0" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
      <div class="flex items-center">
        <svg class="w-5 h-5 text-yellow-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
        </svg>
        <span class="text-yellow-800">No room types found for this property.</span>
      </div>
    </div>

    <!-- Room Type Forms -->
    <div v-else class="space-y-6">
      <div
        v-for="(roomType, index) in localRoomTypes"
        :key="roomType.roomTypeId || index"
        class="bg-blue-50 rounded-lg p-6 relative"
      >
        <h3 class="text-lg font-semibold text-gray-900 mb-4">
          Room Type {{ index + 1 }}
        </h3>
        
        <!-- Room Type ID (readonly) -->
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-1">Room Type ID</label>
          <div class="text-sm font-mono text-gray-600 bg-gray-100 px-3 py-2 rounded">
            {{ roomType.roomTypeId || 'N/A' }}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Facility -->
          <VInput
            :id="`facility_${index}`"
            v-model="roomType.facility"
            label="Facility"
            :required="true"
            maxlength="255"
            placeholder="Enter facility details"
          />

          <!-- Capacity -->
          <VInput
            :id="`capacity_${index}`"
            :model-value="String(roomType.capacity || 1)"
            @update:model-value="updateCapacity(index, $event)"
            type="number"
            label="Capacity"
            :required="true"
            min="1"
          />

          <!-- Price -->
          <VInput
            :id="`price_${index}`"
            :model-value="String(roomType.price || 0)"
            @update:model-value="updatePrice(index, $event)"
            type="number"
            label="Price (IDR)"
            :required="true"
            min="0"
          />
        </div>

        <!-- Description -->
        <div class="mt-4">
          <VTextArea
            :id="`description_${index}`"
            v-model="roomType.description"
            label="Description"
            :required="true"
            maxlength="500"
            rows="3"
            placeholder="Enter room type description"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import type { UpdateRoomTypeRequest } from '@/components/interfaces/property.interface'

// Components
import VInput from '@/components/common/VInput.vue'
import VTextArea from '@/components/common/VTextArea.vue'

// Props
interface Props {
  modelValue: UpdateRoomTypeRequest[]
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: UpdateRoomTypeRequest[]]
}>()

// Reactive data
const localRoomTypes = ref<UpdateRoomTypeRequest[]>([...props.modelValue])

// Watch for external changes
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    localRoomTypes.value = [...newVal]
  }
}, { immediate: true, deep: true })

// Update methods to prevent infinite loops
const updateCapacity = (index: number, value: string) => {
  const numValue = Number(value) || 1
  localRoomTypes.value[index].capacity = numValue
  emit('update:modelValue', [...localRoomTypes.value])
}

const updatePrice = (index: number, value: string) => {
  const numValue = Number(value) || 0
  localRoomTypes.value[index].price = numValue
  emit('update:modelValue', [...localRoomTypes.value])
}

// Watch for local changes
watch(localRoomTypes, (newVal) => {
  emit('update:modelValue', [...newVal])
}, { deep: true })
</script>