<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()

const getLinkClass = (path: string) => route.path === path ? 'text-pink-600' : 'text-black hover:text-pink-600'
</script>

<template>
  <header class="fixed flex items-center w-full gap-4 px-4 py-3 bg-white">
    <RouterLink to="/" class="text-xl font-bold text-pink-600">TravelAPAP</RouterLink>
    <nav class="flex gap-4">
      <RouterLink to="/property" :class="getLinkClass('/property')">Property</RouterLink>
      <RouterLink to="/bookings" :class="getLinkClass('/bookings')">Bookings</RouterLink>
    </nav>
  </header>
</template>