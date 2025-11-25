<!-- filepath: c:\Users\rsula\Documents\Kuliah\APAP\tugas-individu\accommodation-2306222771-fe\src/components/views/error/AccessDeniedView.vue -->

<template>
  <div class="access-denied-container">
    <div class="error-card">
      <div class="error-icon">
        <i class="fas fa-lock"></i>
      </div>
      
      <h1>Access Denied</h1>
      <p class="error-message">
        You don't have permission to access this page.
      </p>
      
      <div class="error-details" v-if="userRole">
        <p>Your role: <strong>{{ userRole }}</strong></p>
      </div>
      
      <div class="action-buttons">
        <router-link to="/" class="btn btn-primary">
          <i class="fas fa-home"></i> Go Home
        </router-link>
        <button @click="goBack" class="btn btn-secondary">
          <i class="fas fa-arrow-left"></i> Go Back
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/components/stores/auth.store'

const router = useRouter()
const authStore = useAuthStore()

const userRole = authStore.user?.role

const goBack = () => {
  router.back()
}
</script>

<style scoped>
.access-denied-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.error-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  padding: 60px 40px;
  text-align: center;
  max-width: 500px;
}

.error-icon {
  font-size: 80px;
  color: #dc3545;
  margin-bottom: 20px;
}

h1 {
  font-size: 32px;
  font-weight: 700;
  color: #333;
  margin-bottom: 12px;
}

.error-message {
  font-size: 16px;
  color: #666;
  margin-bottom: 20px;
}

.error-details {
  background-color: #f8f9fa;
  padding: 16px;
  border-radius: 6px;
  margin: 20px 0;
  font-size: 14px;
  color: #666;
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 30px;
}

.btn {
  padding: 12px 24px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s;
}

.btn-primary {
  background-color: #667eea;
  color: white;
}

.btn-primary:hover {
  background-color: #5568d3;
  transform: translateY(-2px);
}

.btn-secondary {
  background-color: #e9ecef;
  color: #333;
}

.btn-secondary:hover {
  background-color: #dee2e6;
}
</style>