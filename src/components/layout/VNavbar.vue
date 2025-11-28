<script setup lang="ts">
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { onMounted } from 'vue'
import { useAuthStore } from '@/components/stores/auth.store'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const PROFILE_URL = import.meta.env.VITE_PROFILE_URL
const SELF_URL = import.meta.env.VITE_SELF_URL

// ✅ Helper: Check role
const hasRole = (roles: string[]): boolean => {
  if (!authStore.user) return false
  return roles.includes(authStore.user.role)
}

const isAccommodationOwner = (): boolean => {
  return hasRole(['ACCOMMODATION_OWNER', 'SUPERADMIN'])
}

const isCustomer = (): boolean => {
  return hasRole(['CUSTOMER'])
}

// ✅ Redirect ke login di service profile
const goToLogin = () => {
  // Parameter 'redirect' untuk redirect balik ke b.com setelah login
  window.location.href = `${PROFILE_URL}/login?redirect=${encodeURIComponent(SELF_URL)}`
}

const logout = () => {
  authStore.logout()
  router.push('/')
}
</script>

<template>
  <!-- Enhanced version dengan better styling -->
  <header class="fixed top-0 left-0 right-0 z-50 bg-white shadow-sm border-b">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-16">
        <!-- Left side - Logo -->
        <div class="flex items-center">
          <RouterLink 
            to="/" 
            class="text-2xl font-bold text-blue-600 hover:text-blue-700 transition-colors"
          >
            TravelAPAP
          </RouterLink>
        </div>
        
        <!-- Right side - Navigation -->
        <nav class="flex items-center space-x-8">
          <!-- Property (ACCOMMODATION_OWNER, SUPERADMIN, CUSTOMER) -->
          <RouterLink 
            v-if="authStore.isAuthenticated && hasRole(['ACCOMMODATION_OWNER', 'SUPERADMIN', 'CUSTOMER'])"
            to="/property" 
            class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
            :class="{ 'text-blue-600': route.path.startsWith('/property') }"
          >
            <i class="fas fa-building mr-2"></i>Property
          </RouterLink>
          
          <!-- Bookings (ACCOMMODATION_OWNER, SUPERADMIN, CUSTOMER) -->
          <RouterLink 
            v-if="authStore.isAuthenticated && hasRole(['ACCOMMODATION_OWNER', 'SUPERADMIN', 'CUSTOMER'])"
            to="/bookings" 
            class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
            :class="{ 'text-blue-600': route.path.startsWith('/bookings') }"
          >
            <i class="fas fa-calendar-check mr-2"></i>Bookings
          </RouterLink>
          
          <!-- Statistics (ACCOMMODATION_OWNER, SUPERADMIN only) -->
          <RouterLink 
            v-if="authStore.isAuthenticated && isAccommodationOwner()"
            to="/chart" 
            class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
            :class="{ 'text-blue-600': route.path === '/chart' }"
          >
            <i class="fas fa-chart-bar mr-2"></i>Statistics
          </RouterLink>

          <!-- Your Reviews (CUSTOMER only) -->
          <RouterLink 
            v-if="authStore.isAuthenticated && isCustomer()"
            to="/reviews/customer" 
            class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
            :class="{ 'text-blue-600': route.path === '/reviews/customer' }"
            title="Your Reviews"
          >
            <i class="fas fa-bookmark mr-2"></i>My Reviews
          </RouterLink>

          <RouterLink 
            v-if="authStore.isAuthenticated && hasRole(['SUPERADMIN', 'CUSTOMER'])"
            to="/coupon" 
            class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
            :class="{ 'text-blue-600': route.path === '/coupon' }"
            title="Coupons"
          >
            <i class="fas fa-bookmark mr-2"></i>Coupons
          </RouterLink>

          <RouterLink 
            v-if="authStore.isAuthenticated && isCustomer()"
            to="/coupon/purchased" 
            class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
            :class="{ 'text-blue-600': route.path === '/coupon/purchased' }"
            title="Your Coupons"
          >
            <i class="fas fa-bookmark mr-2"></i>My Coupons
          </RouterLink>

          <!-- Auth Section -->
          <div class="flex items-center space-x-3 ml-4 pl-4 border-l border-gray-200">
            <!-- Not authenticated -->
            <template v-if="!authStore.isAuthenticated">
              <button 
                @click="goToLogin"
                class="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors font-medium text-sm"
              >
                <i class="fas fa-sign-in-alt mr-2"></i> Login
              </button>
            </template>

            <!-- Authenticated -->
            <template v-else>
              <div class="flex items-center space-x-3">
                <!-- User Info -->
                <div class="text-right hidden sm:block">
                  <p class="text-sm font-medium text-gray-900">
                    {{ authStore.user?.name || authStore.user?.email }}
                  </p>
                  <p class="text-xs text-gray-500 capitalize">
                    {{ authStore.user?.role?.replace(/_/g, ' ') || 'User' }}
                  </p>
                </div>

                <!-- Logout Button -->
                <button 
                  @click="logout"
                  class="px-3 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition-colors text-sm"
                  title="Logout"
                >
                  <i class="fas fa-sign-out-alt"></i>
                </button>
              </div>
            </template>
          </div>
        </nav>
      </div>
    </div>
  </header>
</template>

<style scoped>
/* ... existing styles ... */
</style>