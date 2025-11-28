<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Main Content -->
    <main class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Back Button -->
      <div class="mb-6">
        <RouterLink 
          to="/coupon"
          class="inline-flex items-center gap-2 px-4 py-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
        >
          <i class="fas fa-arrow-left"></i> Back to Coupons
        </RouterLink>
      </div>

      <!-- ✅ Authorization Check -->
      <div v-if="!isSuperadmin" class="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6">
        <div class="flex items-center gap-4">
          <i class="fas fa-lock text-yellow-600 text-2xl"></i>
          <div>
            <h3 class="font-semibold text-yellow-900">Access Denied</h3>
            <p class="text-yellow-800 text-sm mt-1">Only superadmin can create coupons. Please log in with a superadmin account.</p>
          </div>
        </div>
      </div>

      <!-- ✅ Coupon Form -->
      <CouponForm
        v-else
        ref="formComponent"
        :is-edit-mode="false"
        :is-submitting="isSubmitting"
        :submit-error="submitError"
        @submit="handleSubmit"
        @cancel="handleCancel"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/components/stores/auth.store'
import { useLoyaltyStore } from '@/components/stores/loyalty/loyalty.store'
import CouponForm from '@/components/coupon/CouponForm.vue'
import type { CreateCouponRequest } from '@/components/interfaces/loyalty.interface'

// Router & Stores
const router = useRouter()
const authStore = useAuthStore()
const loyaltyStore = useLoyaltyStore()

// Refs
const formComponent = ref<any>(null)

// State
const isSubmitting = ref(false)
const submitError = ref<string | null>(null)

// ✅ Check if user is superadmin
const isSuperadmin = computed(() => {
  console.log('🔍 Checking if SUPERADMIN:', authStore.user?.role)
  return authStore.isAuthenticated && authStore.user?.role === 'SUPERADMIN'
})

// Methods
const handleSubmit = async (data: CreateCouponRequest) => {
  isSubmitting.value = true
  submitError.value = null

  try {
    console.log('🔄 Creating coupon:', data)

    const result = await loyaltyStore.createCoupon(data)

    if (result) {
      console.log('✅ Coupon created successfully:', result)

      // Show success message
      if (formComponent.value) {
        formComponent.value.setSuccessMessage('Coupon created successfully! Redirecting...')
      }

      // Redirect after 2 seconds
      setTimeout(() => {
        router.push('/coupon')
      }, 2000)
    } else {
      const errorMsg = loyaltyStore.error || 'Failed to create coupon'
      console.error('❌ Create failed:', errorMsg)
      submitError.value = errorMsg
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to create coupon'
    console.error('❌ Error creating coupon:', err)
    submitError.value = errorMsg
  } finally {
    isSubmitting.value = false
  }
}

const handleCancel = () => {
  console.log('❌ Creation cancelled')
  router.push('/coupon')
}

// Lifecycle
onMounted(() => {
  console.log('🎯 CreateCouponView mounted')
  console.log('👤 User role:', authStore.user?.role)

  if (!authStore.isAuthenticated) {
    console.warn('⚠️ User not authenticated, redirecting...')
    router.push('/login')
    return
  }

  if (!isSuperadmin.value) {
    console.warn('⚠️ User is not superadmin, cannot create coupons')
  }
})
</script>

<style scoped>
/* Additional styles if needed */
</style>