<!-- filepath: c:\Users\rsula\Documents\Kuliah\APAP\tugas-individu\accommodation-2306222771-fe\src\components\property\RoomTypesSection.vue -->

<template>
  <div class="border-t pt-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-bold text-gray-900">Room Types</h2>
      <button
        type="button"
        @click="$emit('add-room-type')"
        :disabled="!propertyType"
        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
        </svg>
        Add Room Type
      </button>
    </div>

    <!-- Info Message when no property type selected -->
    <div v-if="!propertyType" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
      <div class="flex items-center">
        <svg class="w-5 h-5 text-yellow-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
        </svg>
        <span class="text-yellow-800">Please select a property type first to see available room type options.</span>
      </div>
    </div>

    <!-- Room Type Forms -->
    <div v-if="propertyType" class="space-y-6">
      <div
        v-for="(roomType, index) in localRoomTypes"
        :key="index"
        class="bg-blue-50 rounded-lg p-6 relative"
      >
        <!-- Remove Button -->
        <button
          v-if="localRoomTypes.length > 1"
          type="button"
          @click="$emit('remove-room-type', index)"
          class="absolute top-4 right-4 text-red-600 hover:text-red-800"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
          </svg>
        </button>

        <h3 class="text-lg font-semibold text-gray-900 mb-4">Room Type {{ index + 1 }}</h3>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Room Type Name -->
          <VSelect
            :id="`roomTypeName_${index}`"
            v-model="roomType.name"
            label="Name"
          >
            <option value="">Select Room Type</option>
            <option 
              v-for="roomTypeName in availableRoomTypeNames" 
              :key="roomTypeName" 
              :value="roomTypeName"
            >
              {{ roomTypeName }}
            </option>
          </VSelect>

          <!-- Facility -->
          <VInput
            :id="`facility_${index}`"
            v-model="roomType.facility"
            label="Facility"
          />

          <!-- Capacity -->
          <VInput
            :id="`capacity_${index}`"
            v-model="roomType.capacity"
            type="number"
            label="Capacity"
          />

          <!-- Price -->
          <VInput
            :id="`price_${index}`"
            v-model="roomType.price"
            type="number"
            label="Price"
          />

          <!-- Floor -->
          <VInput
            :id="`floor_${index}`"
            v-model="roomType.floor"
            type="number"
            label="Floor"
          />

          <!-- Unit -->
          <VInput
            :id="`unit_${index}`"
            v-model="roomType.unit"
            type="number"
            label="Unit"
          />
        </div>

        <!-- Description -->
        <div class="mt-4">
          <VTextArea
            :id="`description_${index}`"
            v-model="roomType.description"
            label="Description"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import type { CreateRoomTypeInPropertyRequest } from '@/components/interfaces/property.interface'
import { ROOM_TYPE_OPTIONS } from '@/components/interfaces/property.interface'

// Components
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'
import VTextArea from '@/components/common/VTextArea.vue'

// Props
interface Props {
  modelValue: CreateRoomTypeInPropertyRequest[]
  propertyType: number
}

const props = defineProps<Props>()

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: CreateRoomTypeInPropertyRequest[]]
  'add-room-type': []
  'remove-room-type': [index: number]
}>()

// Reactive data
const localRoomTypes = ref([...props.modelValue])

// Watch for external changes
watch(() => props.modelValue, (newVal) => {
  localRoomTypes.value = [...newVal]
})

// Watch for local changes
watch(localRoomTypes, (newVal) => {
  emit('update:modelValue', [...newVal])
}, { deep: true })

// Computed
const availableRoomTypeNames = computed((): string[] => {
  if (!props.propertyType || props.propertyType === 0) return []
  
  const typeKey = props.propertyType as keyof typeof ROOM_TYPE_OPTIONS
  const options = ROOM_TYPE_OPTIONS[typeKey]
  
  if (!options) return []
  
  return [...options] as string[]
})
</script>