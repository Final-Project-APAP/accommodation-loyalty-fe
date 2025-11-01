<template>
  <div>
    <!-- Delete Button -->
    <button
      @click="showModal = true"
      :disabled="loading"
      class="inline-flex items-center px-3 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      :class="buttonClass"
    >
      <svg v-if="!loading" class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
      </svg>
      <svg v-else class="animate-spin w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      {{ loading ? 'Deleting...' : buttonText }}
    </button>

    <!-- Confirmation Modal -->
    <Teleport to="body">
      <div
        v-if="showModal"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background-color: rgba(0, 0, 0, 0.3);"
        @click.self="closeModal"
      >
        <div 
          class="bg-white rounded-lg shadow-xl w-full max-w-md transform transition-all duration-200 ease-out"
          :class="{ 'scale-100 opacity-100': showModal, 'scale-95 opacity-0': !showModal }"
          @click.stop
        >
          <!-- Modal Header -->
          <div class="bg-red-600 text-white px-6 py-4 rounded-t-lg">
            <div class="flex justify-between items-center">
              <h3 class="text-lg font-semibold">{{ modalTitle }}</h3>
              <button
                @click="closeModal"
                class="text-white hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-red-700"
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
            <!-- Warning Icon & Message -->
            <div class="flex items-center mb-6">
              <div class="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.268 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-gray-700">{{ modalMessage }}</p>
              </div>
            </div>

            <!-- Property Info -->
            <div v-if="propertyName" class="bg-gray-50 rounded-lg p-4 mb-6 border">
              <div class="text-sm text-gray-600 font-medium">Property to delete:</div>
              <div class="font-semibold text-gray-900 text-lg">{{ propertyName }}</div>
              <div v-if="propertyId" class="text-xs text-gray-500 mt-1">ID: {{ propertyId }}</div>
            </div>

            <!-- Warning Message -->
            <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div class="flex">
                <svg class="w-5 h-5 text-red-400 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                </svg>
                <div class="text-sm text-red-800">
                  <p class="font-medium">This action cannot be undone!</p>
                  <p class="mt-1">All associated room types and rooms will also be permanently deleted.</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="bg-gray-50 px-6 py-4 rounded-b-lg flex justify-end space-x-3 border-t">
            <button
              @click="closeModal"
              :disabled="loading"
              class="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              @click="handleDelete"
              :disabled="loading"
              class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
            >
              <span v-if="loading" class="flex items-center">
                <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Deleting...
              </span>
              <span v-else>Delete Property</span>
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

// Props
interface Props {
  propertyId: string
  propertyName?: string
  buttonText?: string
  buttonClass?: string
  modalTitle?: string
  modalMessage?: string
  loading?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  propertyName: '',
  buttonText: 'Delete',
  buttonClass: '',
  modalTitle: 'Delete Property',
  modalMessage: 'Are you sure you want to delete this property?',
  loading: false
})

// Emits
const emit = defineEmits<{
  'delete': [propertyId: string]
  'cancel': []
}>()

// Reactive data
const showModal = ref(false)

// Methods
const closeModal = () => {
  if (!props.loading) {
    showModal.value = false
    emit('cancel')
  }
}

const handleDelete = () => {
  emit('delete', props.propertyId)
  showModal.value = false
}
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