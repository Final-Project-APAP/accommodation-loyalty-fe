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
            <p class="text-yellow-800 text-sm mt-1">Only superadmin can update coupons. Please log in with a superadmin account.</p>
          </div>
        </div>
      </div>

      <!-- ✅ Loading State -->
      <div v-else-if="isLoading" class="flex justify-center items-center py-20">
        <div class="text-center">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p class="text-gray-600">Loading coupon details...</p>
        </div>
      </div>

      <!-- ✅ Error State -->
      <div v-else-if="loadError && !isLoading" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-center justify-between">
          <div class="flex items-center">
            <i class="fas fa-exclamation-circle text-red-600 text-xl mr-4"></i>
            <div>
              <h3 class="text-red-900 font-semibold">Error Loading Coupon</h3>
              <p class="text-red-700 text-sm mt-1">{{ loadError }}</p>
            </div>
          </div>
          <button 
            @click="loadError = null"
            class="text-red-600 hover:text-red-700 text-xl"
          >
            <i class="fas fa-times"></i>
          </button>
        </div>
        <button 
          @click="fetchCouponDetail" 
          class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          <i class="fas fa-redo mr-2"></i>Try Again
        </button>
      </div>

      <!-- ✅ Coupon Form - Edit Mode -->
      <CouponForm
        v-else-if="couponDetail && !isLoading"
        ref="formComponent"
        :is-edit-mode="true"
        :initial-data="couponDetail"
        :is-submitting="isSubmitting"
        :submit-error="submitError"
        @submit="handleUpdateCoupon"
        @cancel="handleCancel"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute, RouterLink } from 'vue-router'
import { useAuthStore } from '@/components/stores/auth.store'
import { useLoyaltyStore } from '@/components/stores/loyalty/loyalty.store'
import CouponForm from '@/components/coupon/CouponForm.vue'
import type { 
  CouponResponse,
  UpdateCouponRequest,
  CreateCouponRequest
} from '@/components/interfaces/loyalty.interface'
import { toast } from 'vue-sonner'

// Router & Stores
const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const loyaltyStore = useLoyaltyStore()

// Refs
const formComponent = ref<any>(null)

// State
const isLoading = ref(false)
const isSubmitting = ref(false)
const loadError = ref<string | null>(null)
const submitError = ref<string | null>(null)
const couponDetail = ref<CouponResponse | null>(null)

// Computed
const couponId = computed(() => route.params.couponId as string)

const isSuperadmin = computed(() => {
  console.log('🔍 Checking if SUPERADMIN:', authStore.user?.role)
  return authStore.isAuthenticated && authStore.user?.role === 'SUPERADMIN'
})

// Methods
const fetchCouponDetail = async () => {
  isLoading.value = true
  loadError.value = null
  submitError.value = null

  try {
    console.log('🔄 Fetching coupon detail for update:', couponId.value)

    if (!couponId.value || couponId.value.trim() === '') {
      throw new Error('Coupon ID is required')
    }

    const detail = await loyaltyStore.getCouponDetail(couponId.value)

    if (!detail) {
      throw new Error('Failed to load coupon details')
    }

    console.log('✅ Coupon detail fetched:', detail)
    couponDetail.value = detail

  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to load coupon details'
    loadError.value = errorMsg
    console.error('❌ Error fetching coupon detail:', err)

    toast.error('Failed to Load Coupon', {
      description: errorMsg
    })
  } finally {
    isLoading.value = false
  }
}

const handleUpdateCoupon = async (formData: CreateCouponRequest | UpdateCouponRequest) => {
  isSubmitting.value = true
  submitError.value = null

  try {
    console.log('🔄 Updating coupon:', formData)

    // ✅ Cast to UpdateCouponRequest dan add coupon ID
    const updateRequest: UpdateCouponRequest = {
      couponId: couponId.value,
      couponName: formData.couponName,
      description: formData.description,
      points: formData.points,
      percentOff: formData.percentOff
    }

    console.log('📤 Update request:', updateRequest)

    const result = await loyaltyStore.updateCoupon(updateRequest)

    if (result) {
      console.log('✅ Coupon updated successfully:', result)

      // Show success message
      if (formComponent.value) {
        formComponent.value.setSuccessMessage('Coupon updated successfully! Redirecting...')
      }

      // Redirect after 2 seconds
      setTimeout(() => {
        router.push('/coupon')
      }, 2000)
    } else {
      const errorMsg = loyaltyStore.error || 'Failed to update coupon'
      console.error('❌ Update failed:', errorMsg)
      submitError.value = errorMsg
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : 'Failed to update coupon'
    console.error('❌ Error updating coupon:', err)
    submitError.value = errorMsg
  } finally {
    isSubmitting.value = false
  }
}

const handleCancel = () => {
  console.log('❌ Update cancelled')
  router.push('/coupon')
}

// Lifecycle
onMounted(() => {
  console.log('🎯 UpdateCouponView mounted')
  console.log('📋 Route params:', route.params)
  console.log('👤 User role:', authStore.user?.role)

  if (!authStore.isAuthenticated) {
    console.warn('⚠️ User not authenticated, redirecting...')
    router.push('/login')
    return
  }

  if (!isSuperadmin.value) {
    console.warn('⚠️ User is not superadmin, cannot update coupons')
    return
  }

  if (!couponId.value) {
    loadError.value = 'Coupon ID is required'
    console.error('❌ No coupon ID provided')
    return
  }

  fetchCouponDetail()
})
</script>

<style scoped>
/* Additional styles if needed */
</style>