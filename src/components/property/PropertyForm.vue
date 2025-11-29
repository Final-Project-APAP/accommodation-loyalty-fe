<script setup lang="ts">
import { ref, computed, watch, onMounted, readonly } from 'vue'
import { useProvinceStore } from '@/stores/province/province.store'
import { useAuthStore } from '@/stores/auth.store' 
import type { CreatePropertyRequest, UpdatePropertyRequest } from '@/interfaces/property.interface'
import { getAuthHeaders } from '@/utils/auth'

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

// ✅ User Info Interface
interface UserInfo {
  id: string
  username: string
  name: string
  email: string
  role: string
  balance?: number
  loyaltyPoints?: number
  gender?: boolean
  createdAt?: string
  updatedAt?: string
}

// Stores
const provinceStore = useProvinceStore()
const authStore = useAuthStore()

// Reactive data
const selectedProvinceCode = ref<string>('')
const isInitialized = ref(false)
const users = ref<UserInfo[]>([])  // ✅ ADD: List of users
const loadingUsers = ref(false)  // ✅ ADD: Loading state for users

// ✅ UPDATED: Initialize form with type and province for update mode
const localForm = ref<CreatePropertyRequest | UpdatePropertyRequest>(
  props.isUpdateMode 
    ? {
        propertyId: '',
        propertyName: '',
        address: '',
        description: '',
        propertyType: 0,
        province: 0,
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

// ✅ Computed: Check if current user is ACCOMMODATION_OWNER
const isCurrentUserAccommodationOwner = computed(() => {
  return authStore.user?.role === 'ACCOMMODATION_OWNER'
})

// ✅ Computed: Check if current user is SUPERADMIN
const isCurrentUserSuperAdmin = computed(() => {
  return authStore.user?.role === 'SUPERADMIN'
})

// ✅ Computed: Determine if owner fields should be readonly
const shouldOwnerFieldsBeReadonly = computed(() => {
  return !props.isUpdateMode && isCurrentUserAccommodationOwner.value
})

// ✅ NEW: Fetch users dari API
const fetchUsers = async () => {
  try {
    loadingUsers.value = true
    console.log('🚀 Fetching users...')
    
    const apiUrl = import.meta.env.VITE_API_PROFILE_URL || 'http://localhost:8081/api/v1'
    const headers = getAuthHeaders()

    const response = await fetch(`${apiUrl}/users`, {
      method: 'GET',
      headers: headers
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch users: HTTP ${response.status}`)
    }

    const data = await response.json()
    console.log('📥 Users response:', data)
    
    // ✅ Extract users dari response (adjust sesuai struktur response Anda)
    users.value = data.data || data || []
    console.log('✅ Users loaded:', users.value.length)
    
  } catch (err) {
    console.error('❌ Error fetching users:', err)
    users.value = []
  } finally {
    loadingUsers.value = false
  }
}

// ✅ NEW: Watch owner ID change - auto-fill owner name
watch(() => {
  const createForm = localForm.value as CreatePropertyRequest
  return createForm.ownerId
}, (newOwnerId) => {
  if (!newOwnerId || !isInitialized.value) return
  
  console.log('🔄 Owner ID changed:', newOwnerId)
  
  // Find user by ID
  const selectedUser = users.value.find(u => u.id === newOwnerId)
  if (selectedUser) {
    const createForm = localForm.value as CreatePropertyRequest
    createForm.ownerName = selectedUser.name
    console.log('✅ Owner Name auto-filled:', selectedUser.name)
    emitUpdate()
  }
})

// ✅ NEW: Watch owner name change - auto-fill owner ID
watch(() => {
  const createForm = localForm.value as CreatePropertyRequest
  return createForm.ownerName
}, (newOwnerName) => {
  if (!newOwnerName || !isInitialized.value || isCurrentUserAccommodationOwner.value) return
  
  console.log('🔄 Owner Name changed:', newOwnerName)
  
  // Find user by name
  const selectedUser = users.value.find(u => u.name === newOwnerName)
  if (selectedUser) {
    const createForm = localForm.value as CreatePropertyRequest
    createForm.ownerId = selectedUser.id
    console.log('✅ Owner ID auto-filled:', selectedUser.id)
    emitUpdate()
  }
})

// Watch for external changes (from parent/API)
watch(() => props.modelValue, (newVal) => {
  if (newVal && !isInitialized.value) {
    console.log('🔄 Initial form setup with:', newVal)
    localForm.value = { ...newVal }
    
    // ✅ Set province code from API data
    if ('province' in newVal && newVal.province > 0) {
      console.log('📍 Setting province from API:', newVal.province)
      const provinceData = provinceStore.getProvinceByInteger(newVal.province)
      if (provinceData) {
        console.log('📍 Found province code:', provinceData.code)
        selectedProvinceCode.value = provinceData.code
      } else {
        console.warn('⚠️ Province not found for integer:', newVal.province)
      }
    }
    
    // ✅ Prefill owner info if user is ACCOMMODATION_OWNER
    if (!props.isUpdateMode && isCurrentUserAccommodationOwner.value) {
      const createForm = newVal as CreatePropertyRequest
      
      if (!createForm.ownerId && authStore.user?.id) {
        createForm.ownerId = authStore.user.id
        console.log('✅ Owner ID prefilled with current user:', authStore.user.id)
      }
      
      if (!createForm.ownerName && authStore.user?.name) {
        createForm.ownerName = authStore.user.name
        console.log('✅ Owner Name prefilled with current user:', authStore.user.name)
      }
      
      localForm.value = { ...createForm }
    }
    
    isInitialized.value = true
    console.log('✅ Form initialized')
  } else if (newVal && isInitialized.value && JSON.stringify(newVal) !== JSON.stringify(localForm.value)) {
    console.log('🔄 External form update:', newVal)
    localForm.value = { ...newVal }
    
    if ('province' in newVal && newVal.province > 0) {
      const provinceData = provinceStore.getProvinceByInteger(newVal.province)
      if (provinceData) {
        selectedProvinceCode.value = provinceData.code
      }
    }
  }
}, { immediate: true, deep: true })

// Emit update to parent
const emitUpdate = () => {
  if (isInitialized.value) {
    console.log('📤 Emitting update:', localForm.value)
    emit('update:modelValue', { ...localForm.value })
  }
}

// Watch province code changes
watch(selectedProvinceCode, (newCode) => {
  if (!isInitialized.value) {
    console.log('⏳ Not initialized yet, skipping province code update')
    return
  }

  console.log('📍 Province code changed:', newCode)
  
  if ('province' in localForm.value) {
    if (newCode) {
      const provinceInt = provinceStore.getProvinceIntegerByCode(newCode)
      console.log('📍 Converting code to integer:', { code: newCode, integer: provinceInt })
      
      if (provinceInt !== null && provinceInt !== undefined) {
        (localForm.value as any).province = provinceInt
        console.log('✅ Province set to:', provinceInt)
        emitUpdate()
      } else {
        console.warn('⚠️ Could not convert province code to integer:', newCode)
      }
    } else {
      (localForm.value as any).province = 0
      console.log('✅ Province cleared')
      emitUpdate()
    }
  }
})

// Computed
const isFormValid = computed(() => {
  const formData = localForm.value as any
  
  if (props.isUpdateMode) {
    const updateForm = formData as UpdatePropertyRequest
    
    const isBasicValid = updateForm.propertyId?.trim() !== '' &&
                        updateForm.propertyName?.trim() !== '' &&
                        updateForm.address?.trim() !== '' &&
                        updateForm.description?.trim() !== ''
    
    const typeField = (updateForm as any).propertyType || (updateForm as any).type || 0
    const isPropertiesValid = typeField > 0 && updateForm.province > 0
    
    const isRoomTypesValid = updateForm.roomTypes && 
                            updateForm.roomTypes.length > 0 &&
                            updateForm.roomTypes.every(rt => 
                              rt.roomTypeId?.trim() !== '' &&
                              rt.facility?.trim() !== '' &&
                              rt.description?.trim() !== '' &&
                              rt.capacity > 0 &&
                              rt.price >= 0
                            )
    
    return isBasicValid && isPropertiesValid && isRoomTypesValid
  } else {
    const createForm = formData as CreatePropertyRequest
    const typeField = (createForm as any).type || 0
    
    const isValid = createForm.propertyName?.trim() !== '' &&
           typeField > 0 &&
           createForm.address?.trim() !== '' &&
           createForm.province > 0 &&
           createForm.description?.trim() !== '' &&
           createForm.ownerName?.trim() !== '' &&
           createForm.ownerId?.trim() !== '' &&
           createForm.roomTypes && createForm.roomTypes.length > 0
    
    return isValid
  }
})

// Type guards
const isCreateMode = computed(() => !props.isUpdateMode)
const isUpdateModeActive = computed(() => props.isUpdateMode)

// Computed properties for form access
const createForm = computed(() => localForm.value as CreatePropertyRequest)
const updateForm = computed(() => localForm.value as UpdatePropertyRequest)

// Computed properties untuk type dan province
const propertyType = computed({
  get: () => {
    const formData = localForm.value as any
    return formData.propertyType || formData.type || 0
  },
  set: (value: number) => {
    const formData = localForm.value as any
    if (props.isUpdateMode) {
      formData.propertyType = value
    } else {
      formData.type = value
    }
    console.log('✅ Type set to:', value)
    emitUpdate()
  }
})

const propertyProvince = computed({
  get: () => {
    const province = (localForm.value as any).province || 0
    return province
  },
  set: (value: number) => {
    (localForm.value as any).province = value
    
    if (value > 0) {
      const provinceData = provinceStore.getProvinceByInteger(value)
      if (provinceData) {
        selectedProvinceCode.value = provinceData.code
        console.log('📍 Updated selected code:', provinceData.code)
      }
    } else {
      selectedProvinceCode.value = ''
    }
    
    emitUpdate()
  }
})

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

// Input change handlers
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

const handleTypeChange = (value: number) => {
  propertyType.value = value
}

const handleProvinceChange = (value: number) => {
  console.log('🔄 Province change handler called with:', value)
  propertyProvince.value = value
}

// ✅ NEW: Handle owner ID change
const handleOwnerIdChange = (value: string) => {
  // ✅ Prevent change if user is ACCOMMODATION_OWNER
  if (isCurrentUserAccommodationOwner.value) {
    console.warn('⚠️ Owner ID cannot be changed for Accommodation Owner')
    return
  }
  
  const createForm = localForm.value as CreatePropertyRequest
  createForm.ownerId = value
  emitUpdate()
}

// ✅ NEW: Handle owner name change
const handleOwnerNameChange = (value: string) => {
  // ✅ Prevent change if user is ACCOMMODATION_OWNER
  if (isCurrentUserAccommodationOwner.value) {
    console.warn('⚠️ Owner Name cannot be changed for Accommodation Owner')
    return
  }
  
  const createForm = localForm.value as CreatePropertyRequest
  createForm.ownerName = value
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
  try {
    console.log('🚀 Loading provinces...')
    await provinceStore.fetchProvinces()
    console.log('✅ Provinces loaded')
    
    // ✅ NEW: Fetch users jika SUPERADMIN
    if (isCurrentUserSuperAdmin.value) {
      console.log('👤 Current user is SUPERADMIN, fetching users...')
      await fetchUsers()
    }
    
    console.log('👤 Current user:', {
      name: authStore.user?.name,
      role: authStore.user?.role,
      id: authStore.user?.id
    })
  } catch (err) {
    console.warn('⚠️ Failed to load data:', err)
  }
})
</script>

<template>
  <div class="bg-white rounded-lg shadow-sm p-8">
    <h1 class="text-3xl font-bold text-blue-600 mb-8">{{ title }}</h1>

    <!-- ✅ Show role info banner in create mode -->
    <div v-if="!isUpdateMode" class="mb-6 p-3 rounded text-sm" :class="shouldOwnerFieldsBeReadonly ? 'bg-blue-50 border border-blue-200' : 'bg-green-50 border border-green-200'">
      <div v-if="shouldOwnerFieldsBeReadonly" class="text-blue-800">
        <strong>📍 Create Mode (Accommodation Owner):</strong> Owner Name & Owner ID are auto-filled and cannot be changed.
      </div>
      <div v-else class="text-green-800">
        <strong>🔓 Create Mode (Superadmin):</strong> You can select owner from the dropdown.
      </div>
    </div>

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

        <!-- Type -->
        <VSelect
          id="type"
          :model-value="propertyType"
          @update:model-value="handleTypeChange"
          label="Type"
          :required="true"
        >
          <option value="">Select Type</option>
          <option value="1">Hotel</option>
          <option value="2">Villa</option>
          <option value="3">Apartment</option>
        </VSelect>

        <!-- Province -->
        <ProvinceSelect
          v-model:selected-code="selectedProvinceCode"
          :model-value="propertyProvince"
          @update:model-value="handleProvinceChange"
          :required="true"
        />

        <!-- ✅ NEW: Owner Dropdown (Only for SUPERADMIN in Create Mode) -->
        <div v-if="isCreateMode && isCurrentUserSuperAdmin">
          <label for="ownerId" class="block text-sm font-medium text-gray-700 mb-1">
            Owner <span class="text-red-500">*</span>
          </label>
          <select
            id="ownerId"
            :value="createForm.ownerId"
            @change="(e) => handleOwnerIdChange((e.target as HTMLSelectElement).value)"
            :disabled="loadingUsers"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          >
            <option value="">{{ loadingUsers ? 'Loading users...' : 'Select Owner' }}</option>
            <option v-for="user in users" :key="user.id" :value="user.id">
              {{ user.name }} ({{ user.email }})
            </option>
          </select>
        </div>

        <!-- ✅ UPDATED: Owner Name Display (for ACCOMMODATION_OWNER) - DISABLED -->
        <VInput
          v-if="isCreateMode && isCurrentUserAccommodationOwner"
          id="ownerName"
          :model-value="createForm.ownerName"
          @update:model-value="handleOwnerNameChange"
          label="Owner Name"
          :required="true"
          :disabled="true"
          title="Auto-filled with your name (read-only)"
        />

        <!-- ✅ UPDATED: Owner ID Display (for ACCOMMODATION_OWNER) - DISABLED -->
        <VInput
          v-if="isCreateMode && isCurrentUserAccommodationOwner"
          id="ownerId"
          :model-value="createForm.ownerId"
          @update:model-value="handleOwnerIdChange"
          label="Owner ID (UUID)"
          :required="true"
          :disabled="true"
          :readonly="true"
          title="Auto-filled with your ID (read-only)"
        />

        <!-- ✅ UPDATED: Owner Name Display (for SUPERADMIN) - ENABLED only when owner ID selected -->
        <VInput
          v-if="isCreateMode && isCurrentUserSuperAdmin"
          id="ownerName"
          :model-value="createForm.ownerName"
          @update:model-value="handleOwnerNameChange"
          label="Owner Name"
          :required="true"
          :disabled="!createForm.ownerId"
          :title="!createForm.ownerId ? 'Select owner ID first' : 'Owner name (auto-filled)'"
        />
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
      <div v-if="isUpdateModeActive" class="bg-yellow-100 border border-yellow-300 p-4 rounded text-xs space-y-1">
        <strong>Debug:</strong>
        <div>Property ID: <strong>{{ updateForm.propertyId }}</strong></div>
        <div>Type: <strong>{{ propertyType }}</strong> | Province: <strong>{{ propertyProvince }}</strong></div>
        <div>Form Valid: <strong :style="{ color: isFormValid ? 'green' : 'red' }">{{ isFormValid }}</strong></div>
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

        <button
          type="submit"
          :disabled="loading || !isFormValid"
          class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          {{ loading ? 'Saving...' : submitText }}
        </button>
      </div>
    </form>
  </div>
</template>