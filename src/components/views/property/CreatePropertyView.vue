<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- ✅ Auto-fill Owner Data from Auth -->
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
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/components/stores/auth.store'
import { usePropertyStore } from '@/components/stores/property/property.store'
import { useProvinceStore } from '@/components/stores/province/province.store'
import type { CreatePropertyRequest } from '@/components/interfaces/property.interface'

// Components
import PropertyForm from '@/components/property/PropertyForm.vue'

// Router
const router = useRouter()

// Stores
const authStore = useAuthStore()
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
  roomTypes: []
})

// ✅ Initialize form with auto-filled owner data
const initializeForm = () => {
  console.log('🔄 initializeForm called')
  console.log('👤 Auth user:', authStore.user)

  // ✅ AUTO-FILL dari auth store
  if (authStore.isAuthenticated && authStore.user) {
    console.log('✅ User authenticated, auto-filling owner info...')
    form.value.ownerId = authStore.user.id || ''
    form.value.ownerName = authStore.user.name || authStore.user.email || ''

    console.log('✅ Owner info auto-filled:', {
      ownerId: form.value.ownerId,
      ownerName: form.value.ownerName
    })
  } else {
    console.warn('⚠️ User not authenticated, owner info not auto-filled')
  }
}

// ✅ Watch for auth changes (login/logout)
watch(
  () => authStore.user,
  (newUser) => {
    console.log('🔄 Auth user changed:', newUser)
    if (newUser && authStore.isAuthenticated) {
      form.value.ownerId = newUser.id || ''
      form.value.ownerName = newUser.name || newUser.email || ''

      console.log('✅ Owner info updated from auth change')
    }
  },
  { deep: true }
)

// Handle form submission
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

// Lifecycle
onMounted(async () => {
  console.log('🎯 CreatePropertyView mounted')
  console.log('👤 Auth state:', {
    isAuthenticated: authStore.isAuthenticated,
    user: authStore.user
  })

  // Initialize form dengan auto-filled owner data
  initializeForm()

  // Load provinces
  try {
    await provinceStore.fetchProvinces()
    console.log('✅ Provinces loaded')
  } catch (err) {
    console.warn('⚠️ Failed to load provinces from API, using fallback data')
  }
})
</script>

<style scoped>
/* Additional custom styles if needed */
</style>