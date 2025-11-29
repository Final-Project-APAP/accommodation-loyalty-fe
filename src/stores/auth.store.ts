import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import axios from 'axios'
import type {
  LoginRequest,
  RegisterRequest,
  LoginResponse,
  UserInfo,
  CommonResponse,
} from '@/interfaces/auth.interface'

// ✅ UBAH: Sesuaikan dengan service auth Anda
const API_BASE_URL = import.meta.env.VITE_API_PROFILE_URL || 'http://localhost:8081/api/v1'
const ACCOMMODATION_FE_URL = import.meta.env.VITE_SELF_URL || 'http://localhost:5173'
const PROFILE_FE_URL = import.meta.env.VITE_PROFILE_URL || 'http://localhost:5174'

export const useAuthStore = defineStore('auth', () => {
  // State
  const token = ref<string | null>(localStorage.getItem('token'))
  const user = ref<UserInfo | null>(JSON.parse(localStorage.getItem('user') || 'null'))
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Computed
  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const userRole = computed(() => user.value?.role || null)

  // Actions
  // ✅ UPDATED: Login ke service auth
  const login = async (credentials: LoginRequest): Promise<void> => {
    isLoading.value = true
    error.value = null

    try {
      console.log('🚀 Logging in to:', `${API_BASE_URL}/auth/login`)
      
      const response = await axios.post<CommonResponse<LoginResponse>>(
        `${API_BASE_URL}/auth/login`,
        credentials
      )

      const loginData = response.data.data
      token.value = loginData.token
      user.value = loginData.user

      // Store in localStorage
      localStorage.setItem('token', loginData.token)
      localStorage.setItem('user', JSON.stringify(loginData.user))

      // Set default Authorization header for future requests
      axios.defaults.headers.common['Authorization'] = `Bearer ${loginData.token}`
      
      console.log('✅ Login successful')
    } catch (err: any) {
      const message = err.response?.data?.message || 'Login failed. Please try again.'
      error.value = message
      console.error('❌ Login error:', message)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // ✅ UPDATED: Register ke service auth
  const register = async (data: RegisterRequest): Promise<void> => {
    isLoading.value = true
    error.value = null

    try {
      console.log('🚀 Registering to:', `${API_BASE_URL}/auth/register`)
      
      const response = await axios.post<CommonResponse<UserInfo>>(
        `${API_BASE_URL}/auth/register`,
        data
      )

      console.log('✅ Registration successful, logging in...')
      
      // After successful registration, automatically log in
      await login({ email: data.email, password: data.password })
    } catch (err: any) {
      const message = err.response?.data?.message || 'Registration failed. Please try again.'
      error.value = message
      console.error('❌ Register error:', message)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  const logout = () => {
    token.value = null
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    delete axios.defaults.headers.common['Authorization']
    console.log('✅ Logged out')
    window.location.href = `${PROFILE_FE_URL}/logout?redirect=${encodeURIComponent(ACCOMMODATION_FE_URL)}`
  }

  // ✅ SIMPLIFIED: Initialize auth dari localStorage aja
  const initializeAuth = () => {
    if (token.value) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token.value}`
      console.log('✅ Auth initialized from localStorage')
    }
  }

  const updateUserInfo = (updatedUser: UserInfo) => {
    user.value = updatedUser
    localStorage.setItem('user', JSON.stringify(updatedUser))
  }

  return {
    // State
    token,
    user,
    isLoading,
    error,
    // Computed
    isAuthenticated,
    userRole,
    // Actions
    login,
    register,
    logout,
    initializeAuth,
    updateUserInfo,
  }
})