<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()

const getLinkClass = (path: string) => route.path === path ? 'text-pink-600' : 'text-black hover:text-pink-600'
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
        <nav class="flex space-x-8">
          <RouterLink 
            to="/property" 
            class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors relative"
            :class="{ 'text-blue-600': route.path.startsWith('/property') }"
          >
            Property
            <!-- ✅ Active indicator -->
            <span 
              v-if="route.path.startsWith('/property')"
              class="absolute -bottom-4 left-0 right-0 h-0.5 bg-blue-600"
            ></span>
          </RouterLink>
          
          <RouterLink 
            to="/bookings" 
            class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors relative"
            :class="{ 'text-blue-600': route.path.startsWith('/bookings') }"
          >
            Bookings
            <span 
              v-if="route.path.startsWith('/bookings')"
              class="absolute -bottom-4 left-0 right-0 h-0.5 bg-blue-600"
            ></span>
          </RouterLink>
          
          <RouterLink 
            to="/chart" 
            class="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors relative"
            :class="{ 'text-blue-600': route.path === '/chart' }"
          >
            Statistics
            <span 
              v-if="route.path === '/chart'"
              class="absolute -bottom-4 left-0 right-0 h-0.5 bg-blue-600"
            ></span>
          </RouterLink>
        </nav>
      </div>
    </div>
  </header>
</template>