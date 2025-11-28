<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router'
import { Toaster } from 'vue-sonner'
import VNavbar from './components/layout/VNavbar.vue'
import { watch } from 'vue'
import { useAuthStore } from '@/components/stores/auth.store'

const route = useRoute()
const authStore = useAuthStore()

// ✅ Watch untuk monitor perubahan query parameter
watch(
  () => route.query,
  (newQuery) => {
    const token = newQuery.token as string
    const userStr = newQuery.user as string

    if (token && userStr) {
      try {
        console.log('🔐 Capturing login data from URL...')
        
        // Simpan ke localStorage
        localStorage.setItem('token', token)
        localStorage.setItem('user', userStr)
        
        // Update auth store
        authStore.token = token
        authStore.user = JSON.parse(userStr)
        
        // Set axios header
        authStore.initializeAuth()
        
        console.log('✅ Auth data saved!')
        console.log('Token:', token.substring(0, 20) + '...')
        console.log('User:', JSON.parse(userStr))
        
        // Bersihkan URL (remove query parameter)
        window.history.replaceState({}, document.title, window.location.pathname)
      } catch (error) {
        console.error('❌ Failed to parse login data:', error)
      }
    }
  }
)
</script>

<template>
  <Toaster position="top-center" richColors />
  <VNavbar />
  <div class="pt-16">
    <RouterView />
  </div>
</template>