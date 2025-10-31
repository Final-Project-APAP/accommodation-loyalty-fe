<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- ✅ Fix: Use submit-create event -->
      <PropertyForm
        v-model="form"
        :is-update-mode="false"
        title="Add New Property"
        submit-text="Save Property"
        cancel-text="Back to List"
        :loading="propertyStore.loading"
        :error="error"
        @submit-create="handleSubmit"
        @cancel="goBack"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { usePropertyStore } from '@/components/stores/property/property.store'
import { useProvinceStore } from '@/components/stores/province/province.store'
import type { CreatePropertyRequest } from '@/components/interfaces/property.interface'

// Components
import PropertyForm from '@/components/property/PropertyForm.vue'

// Router
const router = useRouter()

// Stores
const propertyStore = usePropertyStore()
const provinceStore = useProvinceStore()

// Reactive data
const error = ref<string>('')
const form = ref<CreatePropertyRequest>({
  propertyName: '',
  type: 0,
  address: '',
  province: 0,
  description: '',
  ownerName: '',
  ownerId: '',
  roomTypes: [] // ✅ Start with empty array, will be populated when type is selected
})

// ✅ Fix: Proper type for handleSubmit
const handleSubmit = async (data: CreatePropertyRequest) => {
  try {
    error.value = ''
    
    console.log('🚀 Submitting property creation:', data)
    
    await propertyStore.createProperty(data)
    console.log('✅ Property created successfully')
    
    router.push('/property')
    
  } catch (err) {
    console.error('❌ Error creating property:', err)
    error.value = err instanceof Error ? err.message : 'Failed to create property'
  }
}

const goBack = () => {
  router.push('/property')
}

// Load provinces on mount
onMounted(async () => {
  try {
    await provinceStore.fetchProvinces()
  } catch (err) {
    console.warn('⚠️ Failed to load provinces from API, using fallback data')
  }
})
</script>

<style scoped>
/* Additional custom styles if needed */
</style>