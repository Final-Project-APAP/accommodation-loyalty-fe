<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'

const route = useRoute()

const getLinkClass = (path: string) => route.path === path ? 'text-pink-600' : 'text-black hover:text-pink-600'
</script>

<template>
  <header class="fixed flex items-center w-full gap-4 px-4 py-3 bg-white">
    <RouterLink to="/" class="text-xl font-bold text-pink-600">SIDating</RouterLink>
    <nav class="flex gap-4">
      <RouterLink to="/profiles" :class="getLinkClass('/profiles')">Profile</RouterLink>
      <RouterLink to="/posts" :class="getLinkClass('/posts')">Posts</RouterLink>
    </nav>
  </header>
</template>