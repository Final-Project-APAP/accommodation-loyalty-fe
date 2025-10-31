<!-- filepath: c:\Users\rsula\Documents\Kuliah\APAP\tugas-individu\accommodation-2306222771-fe\src\components\property\RoomTypesSection.vue -->

<template>
  <div class="border-t pt-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-bold text-gray-900">Room Types</h2>
      <!-- ✅ Clean button - remove force add -->
      <button
        type="button"
        @click="handleAddRoomType"
        :disabled="!propertyType || propertyType === 0"
        class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        :title="(!propertyType || propertyType === 0) ? 'Select property type first' : 'Add room type'"
      >
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
        </svg>
        Add Room Type
      </button>
    </div>

    <!-- ✅ Simplified Debug Info -->
    <div class="bg-blue-50 p-3 rounded mb-4 text-xs space-y-1">
      <div><strong>RoomTypesSection Debug:</strong></div>
      <div>Property Type: <strong>{{ propertyType }}</strong></div>
      <div>Button Disabled: <strong>{{ !propertyType || propertyType === 0 }}</strong></div>
      <div>Local Room Types: <strong>{{ localRoomTypes.length }}</strong></div>
      <div>ModelValue Length: <strong>{{ modelValue.length }}</strong></div>
    </div>

    <!-- ✅ Empty State -->
    <div v-if="localRoomTypes.length === 0" class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
      <div class="flex items-center">
        <svg class="w-5 h-5 text-yellow-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
        </svg>
        <span class="text-yellow-800">
          {{ !propertyType || propertyType === 0 
            ? 'Please select a property type first, then add room types.' 
            : 'No room types yet. Click "Add Room Type" to get started.' }}
        </span>
      </div>
    </div>

    <!-- ✅ Room Types Content -->
    <div v-else>
      <!-- Room Type Forms -->
      <div class="space-y-6">
        <div
          v-for="(roomType, index) in localRoomTypes"
          :key="index"
          class="bg-gray-50 rounded-lg p-6 relative"
        >
          <!-- Remove Button -->
          <button
            v-if="localRoomTypes.length > 1"
            type="button"
            @click="handleRemoveRoomType(index)"
            class="absolute top-4 right-4 p-2 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition-colors"
            title="Remove Room Type"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>

          <h3 class="text-lg font-semibold text-gray-900 mb-4">
            Room Type {{ index + 1 }}
          </h3>

          <!-- ✅ Room Debug Info -->
          <div class="bg-red-50 p-2 rounded mb-4 text-xs">
            <strong>Room {{ index + 1 }}:</strong> 
            Name: "{{ roomType.name }}" | 
            Price: {{ roomType.price }} | 
            Capacity: {{ roomType.capacity }}
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Name -->
            <VSelect
              :id="`name_${index}`"
              :model-value="roomType.name"
              @update:model-value="updateRoomTypeName(index, $event)"
              label="Room Type Name"
              :required="true"
              :key="`name_${index}_${propertyType}`"
            >
              <option value="">Select Room Type</option>
              <option 
                v-for="option in currentRoomTypeOptions" 
                :key="option" 
                :value="option"
              >
                {{ option }}
              </option>
            </VSelect>

            <!-- Facility -->
            <VInput
              :id="`facility_${index}`"
              :model-value="roomType.facility"
              @update:model-value="(value) => { roomType.facility = value; emitUpdate() }"
              label="Facility"
              :required="true"
              maxlength="255"
              placeholder="e.g., WiFi, AC, TV"
            />

            <!-- Capacity -->
            <VInput
              :id="`capacity_${index}`"
              :model-value="String(roomType.capacity)"
              @update:model-value="updateCapacity(index, $event)"
              type="number"
              label="Capacity (persons)"
              :required="true"
              min="1"
            />

            <!-- Price -->
            <VInput
              :id="`price_${index}`"
              :model-value="String(roomType.price)"
              @update:model-value="updatePrice(index, $event)"
              type="number"
              label="Price per Night (IDR)"
              :required="true"
              min="0"
            />

            <!-- Floor -->
            <VInput
              :id="`floor_${index}`"
              :model-value="String(roomType.floor)"
              @update:model-value="updateFloor(index, $event)"
              type="number"
              label="Floor"
              :required="true"
              min="1"
            />

            <!-- Unit -->
            <VInput
              :id="`unit_${index}`"
              :model-value="String(roomType.unit)"
              @update:model-value="updateUnit(index, $event)"
              type="number"
              label="Unit Number"
              :required="true"
              min="1"
            />
          </div>

          <!-- Description -->
          <div class="mt-4">
            <VTextArea
              :id="`description_${index}`"
              :model-value="roomType.description"
              @update:model-value="(value) => { roomType.description = value; emitUpdate() }"
              label="Description"
              :required="true"
              maxlength="500"
              rows="3"
              placeholder="Describe the room features, amenities, etc."
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import type { CreateRoomTypeInPropertyRequest } from '@/components/interfaces/property.interface'
import { ROOM_TYPE_OPTIONS } from '@/components/interfaces/roomtype.interface'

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

// ✅ Emits - REMOVE duplicate events
const emit = defineEmits<{
  'update:modelValue': [value: CreateRoomTypeInPropertyRequest[]]
  // ❌ Remove these - causing double triggering
  // 'add-room-type': []
  // 'remove-room-type': [index: number]
}>()

// Reactive data
const localRoomTypes = ref<CreateRoomTypeInPropertyRequest[]>([...props.modelValue])

// ✅ Get room type options based on property type
const getRoomTypeOptions = (propertyType: number): readonly string[] => {
  console.log('🔍 Getting room type options for property type:', propertyType)
  if (propertyType === 1) return ROOM_TYPE_OPTIONS[1] // Hotel
  if (propertyType === 2) return ROOM_TYPE_OPTIONS[2] // Villa
  if (propertyType === 3) return ROOM_TYPE_OPTIONS[3] // Apartment
  return []
}

// ✅ Computed untuk current room type options
const currentRoomTypeOptions = computed(() => {
  return getRoomTypeOptions(props.propertyType)
})

// ✅ Handle add room type locally - NO EMIT TO PARENT
const handleAddRoomType = () => {
  console.log('🚀 handleAddRoomType called - RoomTypesSection')
  console.log('🔍 Current state:', {
    propertyType: props.propertyType,
    typeOfPropertyType: typeof props.propertyType,
    isDisabled: !props.propertyType || props.propertyType === 0,
    currentLength: localRoomTypes.value.length
  })
  
  if (!props.propertyType || props.propertyType === 0) {
    console.warn('⚠️ Cannot add room type - property type not selected')
    return
  }
  
  const newRoomType: CreateRoomTypeInPropertyRequest = {
    name: '',
    price: 0,
    description: '',
    capacity: 1,
    facility: '',
    floor: 1,
    unit: 1
  }
  
  localRoomTypes.value.push(newRoomType)
  console.log('✅ Room type added successfully, total:', localRoomTypes.value.length)
  
  emitUpdate()
  
  // ❌ REMOVE this - causing double add
  // emit('add-room-type')
}

// ✅ Remove force function - no longer needed
// const forceAddRoomType = () => { ... }

// ✅ Handle remove room type locally - NO EMIT TO PARENT
const handleRemoveRoomType = (index: number) => {
  console.log('🗑️ Removing room type at index:', index)
  
  if (localRoomTypes.value.length > 1) {
    localRoomTypes.value.splice(index, 1)
    console.log('✅ Room type removed, total:', localRoomTypes.value.length)
    emitUpdate()
  }
  
  // ❌ REMOVE this - not needed
  // emit('remove-room-type', index)
}

// Watch for external changes
watch(() => props.modelValue, (newVal) => {
  if (newVal) {
    localRoomTypes.value = [...newVal]
  }
}, { immediate: true, deep: true })

// ✅ Fix property type change watcher - lebih responsive
watch(() => props.propertyType, (newType, oldType) => {
  console.log('🔄 Property type changed:', { oldType, newType })
  
  if (newType !== oldType && localRoomTypes.value.length > 0) {
    // ✅ Reset room type names when property type changes
    const resetRoomTypes = localRoomTypes.value.map(roomType => ({
      ...roomType,
      name: '' // Reset name to empty
    }))
    
    localRoomTypes.value = resetRoomTypes
    console.log('🔄 Room type names reset for new property type')
    emitUpdate()
  }
}, { immediate: false })

// ✅ Watch for changes in current options and validate existing selections
watch(currentRoomTypeOptions, (newOptions, oldOptions) => {
  if (newOptions !== oldOptions && localRoomTypes.value.length > 0) {
    console.log('🔄 Room type options changed:', { oldOptions, newOptions })
    
    // Check if current selections are still valid
    const updatedRoomTypes = localRoomTypes.value.map(roomType => {
      if (roomType.name && !newOptions.includes(roomType.name)) {
        console.log(`🔄 Resetting invalid room type name: ${roomType.name}`)
        return { ...roomType, name: '' }
      }
      return roomType
    })
    
    localRoomTypes.value = updatedRoomTypes
    emitUpdate()
  }
}, { immediate: false })

// Update methods
const updateCapacity = (index: number, value: string) => {
  const numValue = Number(value) || 1
  localRoomTypes.value[index].capacity = numValue
  emitUpdate()
}

const updatePrice = (index: number, value: string) => {
  const numValue = Number(value) || 0
  localRoomTypes.value[index].price = numValue
  emitUpdate()
}

const updateFloor = (index: number, value: string) => {
  const numValue = Number(value) || 1
  localRoomTypes.value[index].floor = numValue
  emitUpdate()
}

const updateUnit = (index: number, value: string) => {
  const numValue = Number(value) || 1
  localRoomTypes.value[index].unit = numValue
  emitUpdate()
}

// ✅ Update room type name handler
const updateRoomTypeName = (index: number, value: string) => {
  console.log(`🔄 Updating room type name for index ${index}:`, value)
  localRoomTypes.value[index].name = value
  emitUpdate()
}

const emitUpdate = () => {
  emit('update:modelValue', [...localRoomTypes.value])
}
</script>