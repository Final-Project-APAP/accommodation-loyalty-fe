<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-50">
    <div class="text-center">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
      <p class="text-lg text-gray-600">Authenticating and processing payment...</p>
      <p class="text-sm text-gray-500 mt-2">You will be redirected shortly</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { setupAuthCallback } from '@/utils/auth'

onMounted(() => {
  // ✅ Setup auth callback handler dengan redirect ke Bill FE
  setupAuthCallback(true)  // true = redirect ke Bill FE jika /bills path
})
</script>