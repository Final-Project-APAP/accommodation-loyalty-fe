<template>
  <!-- ✅ Modal Overlay - Transparan backdrop yang preserve background content -->
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      style="background-color: rgba(0, 0, 0, 0.3);"
      @click="handleBackdropClick"
    >
      <!-- ✅ Modal Content -->
      <div
        class="bg-white rounded-lg shadow-xl w-full max-w-md transform transition-all duration-200 ease-out"
        :class="{ 'scale-100 opacity-100': isOpen, 'scale-95 opacity-0': !isOpen }"
        @click.stop
      >
        <!-- Modal Header -->
        <div class="bg-blue-600 text-white px-6 py-4 rounded-t-lg">
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-semibold">
              {{ title }}
            </h3>
            <button
              @click="closeModal"
              class="text-white hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-blue-700"
              :disabled="loading"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        </div>

        <!-- Modal Body -->
        <div class="p-6">
          <!-- Room Info -->
          <div class="mb-6 p-4 bg-gray-50 rounded-lg border">
            <div class="text-sm text-gray-600 font-medium">Room ID</div>
            <div class="font-semibold text-gray-900 text-lg">{{ roomId }}</div>
          </div>

          <!-- Error Display -->
          <div v-if="error" class="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
            <div class="flex items-center">
              <svg class="w-5 h-5 text-red-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path>
              </svg>
              <span class="text-red-800 text-sm">{{ error }}</span>
            </div>
          </div>

          <!-- Form -->
          <form @submit.prevent="handleSubmit" class="space-y-4">
            <!-- Maintenance Start DateTime -->
            <div>
              <label for="maintenanceStart" class="block text-sm font-medium text-gray-700 mb-2">
                Maintenance Start <span class="text-red-500">*</span>
              </label>
              <input
                id="maintenanceStart"
                v-model="form.maintenanceStart"
                type="datetime-local"
                :min="minDateTime"
                :max="form.maintenanceEnd || undefined"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                :class="{ 'border-red-500 focus:ring-red-500 focus:border-red-500': validationErrors.maintenanceStart }"
                required
                :disabled="loading"
              >
              <p v-if="validationErrors.maintenanceStart" class="text-red-500 text-xs mt-1">
                {{ validationErrors.maintenanceStart }}
              </p>
            </div>

            <!-- Maintenance End DateTime -->
            <div>
              <label for="maintenanceEnd" class="block text-sm font-medium text-gray-700 mb-2">
                Maintenance End <span class="text-red-500">*</span>
              </label>
              <input
                id="maintenanceEnd"
                v-model="form.maintenanceEnd"
                type="datetime-local"
                :min="form.maintenanceStart || minDateTime"
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                :class="{ 'border-red-500 focus:ring-red-500 focus:border-red-500': validationErrors.maintenanceEnd }"
                required
                :disabled="loading"
              >
              <p v-if="validationErrors.maintenanceEnd" class="text-red-500 text-xs mt-1">
                {{ validationErrors.maintenanceEnd }}
              </p>
            </div>

            <!-- Form Validation Summary -->
            <div v-if="Object.keys(validationErrors).length > 0" class="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <div class="flex items-center">
                <svg class="w-5 h-5 text-yellow-400 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                </svg>
                <span class="text-yellow-800 text-sm">Please fix validation errors before submitting</span>
              </div>
            </div>
          </form>
        </div>

        <!-- Modal Footer -->
        <div class="bg-gray-50 px-6 py-4 rounded-b-lg flex justify-end space-x-3 border-t">
          <button
            type="button"
            @click="closeModal"
            class="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            :disabled="loading"
          >
            Cancel
          </button>
          <button
            @click="handleSubmit"
            :disabled="loading || !isFormValid"
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <span v-if="loading" class="flex items-center">
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Creating...
            </span>
            <span v-else>Create Maintenance</span>
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue'

// Props
interface Props {
  isOpen: boolean
  roomId: string
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Add Room Maintenance'
})

// Emits
const emit = defineEmits<{
  'close': []
  'submit': [data: CreateRoomMaintenanceRequest]
}>()

// Types
interface CreateRoomMaintenanceRequest {
  roomId: string
  maintenanceStart: string // ISO datetime string
  maintenanceEnd: string   // ISO datetime string
}

// Reactive data
const loading = ref(false)
const error = ref('')
const form = ref({
  maintenanceStart: '',
  maintenanceEnd: ''
})

const validationErrors = ref<Record<string, string>>({})

// Computed
const minDateTime = computed(() => {
  const now = new Date()
  // Format to YYYY-MM-DDTHH:MM (required format for datetime-local)
  return now.toISOString().slice(0, 16)
})

const isFormValid = computed(() => {
  return form.value.maintenanceStart && 
         form.value.maintenanceEnd && 
         Object.keys(validationErrors.value).length === 0
})

// Methods
const validateForm = () => {
  validationErrors.value = {}

  if (!form.value.maintenanceStart) {
    validationErrors.value.maintenanceStart = 'Maintenance start date is required'
  }

  if (!form.value.maintenanceEnd) {
    validationErrors.value.maintenanceEnd = 'Maintenance end date is required'
  }

  if (form.value.maintenanceStart && form.value.maintenanceEnd) {
    const startDate = new Date(form.value.maintenanceStart)
    const endDate = new Date(form.value.maintenanceEnd)
    const now = new Date()

    if (startDate < now) {
      validationErrors.value.maintenanceStart = 'Maintenance start cannot be in the past'
    }

    if (endDate <= startDate) {
      validationErrors.value.maintenanceEnd = 'Maintenance end must be after start date'
    }

    // Maximum maintenance period check (optional - adjust as needed)
    const maxDays = 30
    const daysDiff = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    if (daysDiff > maxDays) {
      validationErrors.value.maintenanceEnd = `Maximum maintenance period is ${maxDays} days`
    }
  }
}

const resetForm = () => {
  form.value = {
    maintenanceStart: '',
    maintenanceEnd: ''
  }
  validationErrors.value = {}
  error.value = ''
  loading.value = false
}

const closeModal = () => {
  if (!loading.value) {
    resetForm()
    emit('close')
  }
}

const handleBackdropClick = () => {
  if (!loading.value) {
    closeModal()
  }
}

const handleSubmit = async () => {
  try {
    // Validate form
    validateForm()
    
    if (Object.keys(validationErrors.value).length > 0) {
      console.warn('⚠️ Form validation failed:', validationErrors.value)
      return
    }

    loading.value = true
    error.value = ''

    console.log('🔧 Submitting room maintenance:', {
      roomId: props.roomId,
      start: form.value.maintenanceStart,
      end: form.value.maintenanceEnd
    })

    // ✅ Fix: Convert to local ISO format without timezone conversion
    const formatToLocalISO = (dateTimeString: string): string => {
      // Create date object from datetime-local input
      const date = new Date(dateTimeString)
      
      // Get timezone offset in minutes
      const timezoneOffset = date.getTimezoneOffset()
      
      // Adjust for timezone offset to get correct local time
      const localDate = new Date(date.getTime() - (timezoneOffset * 60000))
      
      // Return ISO string but remove the 'Z' to indicate local time
      return localDate.toISOString().slice(0, -1)
    }

    const requestData: CreateRoomMaintenanceRequest = {
      roomId: props.roomId,
      maintenanceStart: formatToLocalISO(form.value.maintenanceStart),
      maintenanceEnd: formatToLocalISO(form.value.maintenanceEnd)
    }

    console.log('📅 Converted dates:', {
      original: {
        start: form.value.maintenanceStart,
        end: form.value.maintenanceEnd
      },
      converted: {
        start: requestData.maintenanceStart,
        end: requestData.maintenanceEnd
      }
    })

    emit('submit', requestData)

  } catch (err) {
    console.error('❌ Error in form submission:', err)
    error.value = err instanceof Error ? err.message : 'Failed to submit form'
  } finally {
    loading.value = false
  }
}

// Watchers
watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    // Reset form when modal opens
    resetForm()
    // Focus on first input after modal opens
    nextTick(() => {
      const firstInput = document.getElementById('maintenanceStart')
      if (firstInput) {
        firstInput.focus()
      }
    })
  }
})

// Prevent body scroll when modal is open
watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    document.body.style.overflow = 'hidden'
    resetForm()
    nextTick(() => {
      const firstInput = document.getElementById('maintenanceStart')
      if (firstInput) {
        firstInput.focus()
      }
    })
  } else {
    document.body.style.overflow = 'auto'
  }
})

// Watch form changes for real-time validation
watch([() => form.value.maintenanceStart, () => form.value.maintenanceEnd], () => {
  if (form.value.maintenanceStart || form.value.maintenanceEnd) {
    validateForm()
  }
}, { deep: true })
</script>

<style scoped>
/* ✅ Smooth modal animations */
.modal-enter-active {
  transition: all 0.2s ease-out;
}

.modal-leave-active {
  transition: all 0.15s ease-in;
}

.modal-enter-from {
  opacity: 0;
  transform: scale(0.95);
}

.modal-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>