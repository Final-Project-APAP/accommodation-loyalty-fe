<script setup lang="ts">
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { useProvinceStore } from '@/components/stores/province/province.store'
import type { CreatePropertyRequest, CreateRoomTypeInPropertyRequest, UpdatePropertyRequest, UpdateRoomTypeRequest } from '@/components/interfaces/property.interface'

// Components
import VInput from '@/components/common/VInput.vue'
import VSelect from '@/components/common/VSelect.vue'
import VTextArea from '@/components/common/VTextArea.vue'
import ProvinceSelect from './ProvinceSelect.vue'
import RoomTypesSection from './RoomTypesSection.vue'
import UpdateRoomTypesSection from './UpdateRoomTypesSection.vue'

// Props
interface Props {
  modelValue?: CreatePropertyRequest | UpdatePropertyRequest
  title?: string
  submitText?: string
  cancelText?: string
  loading?: boolean
  error?: string
  isUpdateMode?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Property Form',
  submitText: 'Save',
  cancelText: 'Cancel',
  loading: false,
  error: '',
  isUpdateMode: false
})

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: CreatePropertyRequest | UpdatePropertyRequest]
  'submit-create': [data: CreatePropertyRequest]
  'submit-update': [data: UpdatePropertyRequest]
  'cancel': []
}>()

// Store
const provinceStore = useProvinceStore()

// Reactive data
const selectedProvinceCode = ref<string>('')
const isInitialized = ref(false)

// ✅ Fix initial form structure
const localForm = ref<CreatePropertyRequest | UpdatePropertyRequest>(
  props.isUpdateMode 
    ? {
        propertyId: '',
        propertyName: '',
        address: '',
        description: '',
        roomTypes: []
      } as UpdatePropertyRequest
    : {
        propertyName: '',
        type: 0,
        address: '',
        province: 0,
        description: '',
        ownerName: '',
        ownerId: '',
        roomTypes: []
      } as CreatePropertyRequest
)

// ✅ Fix external changes watcher - prevent loops
watch(() => props.modelValue, (newVal) => {
  if (newVal && !isInitialized.value) {
    console.log('🔄 Initial form setup with:', newVal)
    localForm.value = { ...newVal }
    
    // Set province code for create mode
    if (!props.isUpdateMode && 'province' in newVal && newVal.province > 0) {
      const provinceData = provinceStore.getProvinceByInteger(newVal.province)
      if (provinceData) {
        selectedProvinceCode.value = provinceData.code
      }
    }
    
    isInitialized.value = true
  } else if (newVal && isInitialized.value && JSON.stringify(newVal) !== JSON.stringify(localForm.value)) {
    console.log('🔄 External form update:', newVal)
    localForm.value = { ...newVal }
  }
}, { immediate: true, deep: true })

// ✅ Remove automatic emit watcher to prevent loops
// Only emit when user actually changes something
const emitUpdate = () => {
  if (isInitialized.value) {
    emit('update:modelValue', { ...localForm.value })
  }
}

// Watch province code changes (only for create mode)
watch(selectedProvinceCode, (newCode) => {
  if (!props.isUpdateMode && 'province' in localForm.value && isInitialized.value) {
    if (newCode) {
      const provinceInt = provinceStore.getProvinceIntegerByCode(newCode)
      if (provinceInt !== null) {
        (localForm.value as CreatePropertyRequest).province = provinceInt
        emitUpdate()
      }
    } else {
      (localForm.value as CreatePropertyRequest).province = 0
      emitUpdate()
    }
  }
})

// Computed
const isFormValid = computed(() => {
  if (props.isUpdateMode) {
    const updateForm = localForm.value as UpdatePropertyRequest
    const isBasicValid = updateForm.propertyId?.trim() !== '' &&
                        updateForm.propertyName?.trim() !== '' &&
                        updateForm.address?.trim() !== '' &&
                        updateForm.description?.trim() !== ''
    
    const isRoomTypesValid = updateForm.roomTypes && 
                            updateForm.roomTypes.length > 0 &&
                            updateForm.roomTypes.every(rt => 
                              rt.roomTypeId?.trim() !== '' &&
                              rt.facility?.trim() !== '' &&
                              rt.description?.trim() !== '' &&
                              rt.capacity > 0 &&
                              rt.price >= 0
                            )
    
    return isBasicValid && isRoomTypesValid
  } else {
    const createForm = localForm.value as CreatePropertyRequest
    return createForm.propertyName?.trim() !== '' &&
           createForm.type > 0 &&
           createForm.address?.trim() !== '' &&
           createForm.province > 0 &&
           createForm.description?.trim() !== '' &&
           createForm.ownerName?.trim() !== '' &&
           createForm.ownerId?.trim() !== '' &&
           createForm.roomTypes && createForm.roomTypes.length > 0
  }
})

// Type guards
const isCreateMode = computed(() => !props.isUpdateMode)
const isUpdateModeActive = computed(() => props.isUpdateMode)

// Computed properties for form access
const createForm = computed(() => localForm.value as CreatePropertyRequest)
const updateForm = computed(() => localForm.value as UpdatePropertyRequest)

// Methods
const generateUUID = () => {
  if (isCreateMode.value) {
    (localForm.value as CreatePropertyRequest).ownerId = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0
      const v = c === 'x' ? r : (r & 0x3 | 0x8)
      return v.toString(16)
    })
    emitUpdate()
  }
}

const addRoomType = () => {
  if (isCreateMode.value && createForm.value.type > 0) {
    createForm.value.roomTypes.push({
      name: '',
      price: 0,
      description: '',
      capacity: 1,
      facility: '',
      floor: 1,
      unit: 1
    })
    emitUpdate()
  }
}

const removeRoomType = (index: number) => {
  if (isCreateMode.value && createForm.value.roomTypes.length > 1) {
    createForm.value.roomTypes.splice(index, 1)
    emitUpdate()
  }
}

// ✅ Input change handlers to emit updates
const handlePropertyNameChange = (value: string) => {
  localForm.value.propertyName = value
  emitUpdate()
}

const handleAddressChange = (value: string) => {
  localForm.value.address = value
  emitUpdate()
}

const handleDescriptionChange = (value: string) => {
  localForm.value.description = value
  emitUpdate()
}

const handleRoomTypesChange = (roomTypes: any[]) => {
  if (props.isUpdateMode) {
    (localForm.value as UpdatePropertyRequest).roomTypes = roomTypes
  } else {
    (localForm.value as CreatePropertyRequest).roomTypes = roomTypes
  }
  emitUpdate()
}

// ✅ Fix handleSubmit
const handleSubmit = () => {
  console.log('🚀 Form submit attempt:', {
    isFormValid: isFormValid.value,
    isUpdateMode: props.isUpdateMode,
    form: localForm.value
  })
  
  if (isFormValid.value) {
    if (props.isUpdateMode) {
      console.log('📤 Emitting submit-update:', localForm.value)
      emit('submit-update', localForm.value as UpdatePropertyRequest)
    } else {
      console.log('📤 Emitting submit-create:', localForm.value)
      emit('submit-create', localForm.value as CreatePropertyRequest)
    }
  } else {
    console.warn('⚠️ Form is not valid, cannot submit')
  }
}

// Initialize
onMounted(async () => {
  if (isCreateMode.value) {
    try {
      await provinceStore.fetchProvinces()
    } catch (err) {
      console.warn('⚠️ Failed to load provinces')
    }
  }
})
</script>

<template>
  <div class="bg-white rounded-lg shadow-sm p-8">
    <h1 class="text-3xl font-bold text-blue-600 mb-8">{{ title }}</h1>

    <!-- Error Display -->
    <div v-if="error" class="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
      <div class="flex items-center">
        <svg class="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
        </svg>
        <span class="text-red-800">{{ error }}</span>
      </div>
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-6">
      <!-- Property ID for Update Mode (readonly) -->
      <div v-if="isUpdateModeActive" class="bg-blue-50 rounded-lg p-4 mb-6">
        <label class="block text-sm font-medium text-gray-700 mb-1">Property ID</label>
        <div class="text-lg font-mono text-blue-800">{{ updateForm.propertyId }}</div>
      </div>

      <!-- Property Basic Info -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Property Name -->
        <VInput
          id="propertyName"
          :model-value="localForm.propertyName"
          @update:model-value="handlePropertyNameChange"
          label="Property Name"
          :required="true"
        />

        <!-- Type - Only for Create Mode -->
        <VSelect
          v-if="isCreateMode"
          id="type"
          v-model="createForm.type"
          label="Type"
          :required="true"
          @update:model-value="emitUpdate"
        >
          <option value="">Select Type</option>
          <option value="1">Hotel</option>
          <option value="2">Villa</option>
          <option value="3">Apartment</option>
        </VSelect>

        <!-- Province - Only for Create Mode -->
        <ProvinceSelect
          v-if="isCreateMode"
          v-model:selected-code="selectedProvinceCode"
          v-model:province-id="createForm.province"
          :required="true"
        />

        <!-- Owner Name - Only for Create Mode -->
        <VInput
          v-if="isCreateMode"
          id="ownerName"
          v-model="createForm.ownerName"
          @update:model-value="emitUpdate"
          label="Owner Name"
          :required="true"
        />

        <!-- Owner ID - Only for Create Mode -->
        <div v-if="isCreateMode">
          <VInput
            id="ownerId"
            v-model="createForm.ownerId"
            @update:model-value="emitUpdate"
            label="Owner ID (UUID)"
            :required="true"
          />
          <button
            type="button"
            @click="generateUUID"
            class="mt-1 text-sm text-blue-600 hover:text-blue-800"
          >
            Generate UUID
          </button>
        </div>
      </div>

      <!-- Address -->
      <VTextArea
        id="address"
        :model-value="localForm.address"
        @update:model-value="handleAddressChange"
        label="Address"
        :required="true"
      />

      <!-- Description -->
      <VTextArea
        id="description"
        :model-value="localForm.description"
        @update:model-value="handleDescriptionChange"
        label="Description"
        :required="true"
      />

      <!-- Room Types Section -->
      <RoomTypesSection
        v-if="isCreateMode"
        :model-value="createForm.roomTypes"
        @update:model-value="handleRoomTypesChange"
        :property-type="createForm.type"
        @add-room-type="addRoomType"
        @remove-room-type="removeRoomType"
      />

      <UpdateRoomTypesSection
        v-else
        :model-value="updateForm.roomTypes"
        @update:model-value="handleRoomTypesChange"
      />

      <!-- Debug Info -->
      <div v-if="isUpdateModeActive" class="bg-gray-100 p-4 rounded text-xs">
        <strong>Debug:</strong> Room Types Count: {{ updateForm.roomTypes?.length || 0 }}
        <br>Valid: {{ isFormValid }}
        <br>Initialized: {{ isInitialized }}
      </div>

      <!-- Action Buttons -->
      <div class="flex justify-between pt-6">
        <button
          type="button"
          @click="$emit('cancel')"
          class="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
        >
          {{ cancelText }}
        </button>

        <div class="flex space-x-4">
          <button
            v-if="isCreateMode"
            type="button"
            @click="addRoomType"
            :disabled="!createForm.type"
            class="px-6 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors disabled:opacity-50"
          >
            Add Room Type
          </button>

          <button
            type="submit"
            :disabled="loading || !isFormValid"
            class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {{ loading ? 'Saving...' : submitText }}
          </button>
        </div>
      </div>
    </form>
  </div>
</template>