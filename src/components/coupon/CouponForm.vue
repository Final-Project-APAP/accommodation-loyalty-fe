<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
    <!-- Form Header -->
    <div class="mb-8">
      <h2 class="text-2xl font-bold text-gray-900">{{ isEditMode ? 'Edit Coupon' : 'Create New Coupon' }}</h2>
      <p class="text-gray-600 mt-2">{{ isEditMode ? 'Update coupon details' : 'Add a new coupon to your loyalty program' }}</p>
    </div>

    <!-- Form -->
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <!-- ✅ Coupon Name - Using VInput -->
      <div>
        <label for="couponName" class="block text-sm font-semibold text-gray-900 mb-2">
          <i class="fas fa-tag text-blue-600 mr-2"></i>Coupon Name
          <span class="text-red-600">*</span>
        </label>
        <VInput
          id="couponName"
          v-model="formData.couponName"
          type="text"
          name="couponName"
          placeholder="e.g., Summer Discount 20%"
          :maxlength="100"
          :class="{ 'border-red-500 focus:ring-red-600': errors.couponName }"
          @blur="validateField('couponName')"
        />
        <div v-if="errors.couponName" class="mt-2 text-red-600 text-sm flex items-center gap-2">
          <i class="fas fa-exclamation-circle"></i>{{ errors.couponName }}
        </div>
        <p class="mt-2 text-xs text-gray-500">{{ formData.couponName.length }}/100 characters</p>
      </div>

      <!-- ✅ Description - Using VTextArea -->
      <div>
        <label for="description" class="block text-sm font-semibold text-gray-900 mb-2">
          <i class="fas fa-align-left text-blue-600 mr-2"></i>Description
          <span class="text-red-600">*</span>
        </label>
        <VTextArea
          id="description"
          v-model="formData.description"
          name="description"
          placeholder="Describe what this coupon offers..."
          :maxlength="255"
          :rows="4"
          :class="{ 'border-red-500 focus:ring-red-600': errors.description }"
          @blur="validateField('description')"
        />
        <div v-if="errors.description" class="mt-2 text-red-600 text-sm flex items-center gap-2">
          <i class="fas fa-exclamation-circle"></i>{{ errors.description }}
        </div>
        <p class="mt-2 text-xs text-gray-500">{{ formData.description.length }}/255 characters</p>
      </div>

      <!-- Points & Discount Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- ✅ Points Required - Using VInput -->
        <div>
          <label for="points" class="block text-sm font-semibold text-gray-900 mb-2">
            <i class="fas fa-star text-yellow-500 mr-2"></i>Points Required
            <span class="text-red-600">*</span>
          </label>
          <div class="relative">
            <VInput
              id="points"
              v-model="formData.points"
              type="number"
              name="points"
              placeholder="100"
              :min="1"
              :max="999999"
              :class="{ 'border-red-500 focus:ring-red-600': errors.points }"
              @blur="validateField('points')"
            />
            <span class="absolute right-4 top-3.5 text-gray-500 font-medium">pts</span>
          </div>
          <div v-if="errors.points" class="mt-2 text-red-600 text-sm flex items-center gap-2">
            <i class="fas fa-exclamation-circle"></i>{{ errors.points }}
          </div>
          <p class="mt-2 text-xs text-gray-500">Customers need this many points to purchase</p>
        </div>

        <!-- ✅ Discount Percentage - Using VInput -->
        <div>
          <label for="percentOff" class="block text-sm font-semibold text-gray-900 mb-2">
            <i class="fas fa-percent text-green-600 mr-2"></i>Discount Percentage
            <span class="text-red-600">*</span>
          </label>
          <div class="relative">
            <VInput
              id="percentOff"
              v-model="formData.percentOff"
              type="number"
              name="percentOff"
              placeholder="20"
              :min="1"
              :max="100"
              :class="{ 'border-red-500 focus:ring-red-600': errors.percentOff }"
              @blur="validateField('percentOff')"
            />
            <span class="absolute right-4 top-3.5 text-gray-500 font-medium">%</span>
          </div>
          <div v-if="errors.percentOff" class="mt-2 text-red-600 text-sm flex items-center gap-2">
            <i class="fas fa-exclamation-circle"></i>{{ errors.percentOff }}
          </div>
          <p class="mt-2 text-xs text-gray-500">Discount amount (1-100%)</p>
        </div>
      </div>

      <!-- Preview Section -->
      <div class="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <h3 class="text-sm font-semibold text-gray-900 mb-4">
          <i class="fas fa-eye text-blue-600 mr-2"></i>Preview
        </h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Preview Card -->
          <div class="bg-white rounded-lg p-4 border border-blue-200">
            <div class="flex items-start justify-between mb-3">
              <div>
                <p class="font-semibold text-gray-900 text-sm">{{ formData.couponName || 'Coupon Name' }}</p>
                <p class="text-xs text-gray-500 mt-1">{{ formData.description || 'Description will appear here...' }}</p>
              </div>
              <div v-if="formData.percentOff" class="bg-yellow-400 text-yellow-900 rounded-full w-14 h-14 flex items-center justify-center font-bold text-center text-sm">
                {{ formData.percentOff }}<span class="text-xs">%</span>
              </div>
            </div>
          </div>

          <!-- Preview Stats -->
          <div class="space-y-2">
            <div class="bg-white rounded-lg p-3 flex items-center justify-between border border-blue-200">
              <span class="text-xs text-gray-600">
                <i class="fas fa-star text-blue-600 mr-2"></i>Points Required
              </span>
              <span class="font-bold text-lg text-blue-600">
                {{ formData.points || 0 }}
              </span>
            </div>
            <div class="bg-white rounded-lg p-3 flex items-center justify-between border border-blue-200">
              <span class="text-xs text-gray-600">
                <i class="fas fa-percent text-green-600 mr-2"></i>Discount
              </span>
              <span class="font-bold text-lg text-green-600">
                {{ formData.percentOff || 0 }}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Form Actions -->
      <div class="flex gap-4 pt-8 border-t border-gray-200">
        <button
          type="submit"
          :disabled="isSubmitting || !isFormValid"
          class="flex-1 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <i v-if="!isSubmitting" :class="[isEditMode ? 'fas fa-save' : 'fas fa-plus']"></i>
          <i v-else class="fas fa-spinner animate-spin"></i>
          {{ isSubmitting ? 'Processing...' : (isEditMode ? 'Update Coupon' : 'Create Coupon') }}
        </button>

        <button
          type="button"
          @click="handleCancel"
          class="flex-1 px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors flex items-center justify-center gap-2"
        >
          <i class="fas fa-times"></i>
          Cancel
        </button>
      </div>

      <!-- Form Error -->
      <div v-if="formError" class="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
        <i class="fas fa-exclamation-triangle text-red-600 mt-0.5"></i>
        <div>
          <h4 class="font-semibold text-red-900">Error</h4>
          <p class="text-red-700 text-sm mt-1">{{ formError }}</p>
        </div>
      </div>

      <!-- Success Message -->
      <div v-if="successMessage" class="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
        <i class="fas fa-check-circle text-green-600 mt-0.5"></i>
        <div>
          <h4 class="font-semibold text-green-900">Success!</h4>
          <p class="text-green-700 text-sm mt-1">{{ successMessage }}</p>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import VInput from '@/components/common/VInput.vue'
import VTextArea from '@/components/common/VTextArea.vue'
import type { CreateCouponRequest, UpdateCouponRequest, CouponResponse, CouponFormState } from '@/interfaces/loyalty.interface'

// Props
interface Props {
  isEditMode?: boolean
  initialData?: CouponResponse | null
  isSubmitting?: boolean
  submitError?: string | null
}

const props = withDefaults(defineProps<Props>(), {
  isEditMode: false,
  initialData: null,
  isSubmitting: false,
  submitError: null
})

// Emits
const emit = defineEmits<{
  submit: [data: CreateCouponRequest | UpdateCouponRequest]
  cancel: []
}>()

// Form State
const formData = ref<CouponFormState>({
  couponName: '',
  description: '',
  points: 0,
  percentOff: 0
})

// UI State
const errors = ref<Record<string, string | undefined>>({})
const formError = ref<string | null>(null)
const successMessage = ref<string | null>(null)
const touched = ref<Set<keyof CouponFormState>>(new Set())

// ✅ Watch for external error changes
watch(() => props.submitError, (newError) => {
  if (newError) {
    formError.value = newError
  }
})

// ✅ Initialize form with data jika edit mode
watch(() => props.initialData, (newData) => {
  if (newData && props.isEditMode) {
    formData.value = {
      couponName: newData.couponName || '',
      description: newData.description || '',
      points: newData.points || 0,
      percentOff: newData.percentOff || 0
    }
  }
}, { immediate: true })

// ✅ NEW: Watch formData changes untuk real-time validation
watch(formData, (newData) => {
  // Validate touched fields in real-time
  touched.value.forEach((field) => {
    validateField(field)
  })
}, { deep: true })

// Computed
const isFormValid = computed(() => {
  return (
    formData.value.couponName.trim().length >= 5 &&
    formData.value.description.trim().length > 0 &&
    formData.value.points > 0 &&
    formData.value.percentOff > 0 &&
    formData.value.percentOff <= 100 &&
    Object.keys(errors.value).filter(key => errors.value[key]).length === 0
  )
})

// ✅ Methods - Type safe
const validateField = (field: keyof CouponFormState) => {
  touched.value.add(field)
  const error = getFieldError(field)
  if (error) {
    errors.value[field] = error
  } else {
    delete errors.value[field]
  }
}

const getFieldError = (field: keyof CouponFormState): string | undefined => {
  const value = formData.value[field]

  switch (field) {
    case 'couponName': {
      const nameValue = value as string
      if (!nameValue || nameValue.trim().length === 0) {
        return 'Coupon name is required'
      }
      if (nameValue.trim().length < 5) {
        return 'Coupon name must be at least 5 characters'
      }
      if (nameValue.length > 100) {
        return 'Coupon name must not exceed 100 characters'
      }
      break
    }

    case 'description': {
      const descValue = value as string
      if (!descValue || descValue.trim().length === 0) {
        return 'Description is required'
      }
      if (descValue.length > 255) {
        return 'Description must not exceed 255 characters'
      }
      break
    }

    case 'points': {
      const pointsValue = value as number
      if (!pointsValue || pointsValue < 1) {
        return 'Points must be at least 1'
      }
      if (pointsValue > 999999) {
        return 'Points cannot exceed 999,999'
      }
      break
    }

    case 'percentOff': {
      const percentValue = value as number
      if (!percentValue || percentValue < 1) {
        return 'Discount must be at least 1%'
      }
      if (percentValue > 100) {
        return 'Discount cannot exceed 100%'
      }
      break
    }
  }

  return undefined
}

const validateForm = (): boolean => {
  errors.value = {}
  let isValid = true

  const fields: (keyof CouponFormState)[] = ['couponName', 'description', 'points', 'percentOff']
  
  fields.forEach((field) => {
    const error = getFieldError(field)
    if (error) {
      errors.value[field] = error
      isValid = false
    }
  })

  return isValid
}

const handleSubmit = () => {
  formError.value = null
  successMessage.value = null

  if (!validateForm()) {
    formError.value = 'Please fix all errors before submitting'
    console.error('❌ Form validation failed')
    return
  }

  // ✅ Create submit data with proper typing
  let submitData: CreateCouponRequest | UpdateCouponRequest

  if (props.isEditMode && props.initialData) {
    // ✅ For update: include couponId
    submitData = {
      couponId: props.initialData.couponId,
      couponName: formData.value.couponName,
      description: formData.value.description,
      points: formData.value.points,
      percentOff: formData.value.percentOff
    } as UpdateCouponRequest
  } else {
    // ✅ For create: no couponId
    submitData = {
      couponName: formData.value.couponName,
      description: formData.value.description,
      points: formData.value.points,
      percentOff: formData.value.percentOff
    } as CreateCouponRequest
  }

  console.log('📤 Submitting form:', submitData)
  emit('submit', submitData)
}

const handleCancel = () => {
  console.log('❌ Form cancelled')
  emit('cancel')
}

// ✅ Expose methods dengan proper typing
defineExpose({
  validateForm,
  resetForm: () => {
    formData.value = {
      couponName: '',
      description: '',
      points: 0,
      percentOff: 0
    }
    errors.value = {}
    touched.value.clear()
  },
  setSuccessMessage: (message: string) => {
    successMessage.value = message
  }
})
</script>

<style scoped>
/* Character counter animation */
p {
  transition: color 0.3s ease;
}

/* Error animation */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>