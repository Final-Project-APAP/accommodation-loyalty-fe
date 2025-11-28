import { defineStore } from 'pinia'
import { ref } from 'vue'
import { toast } from 'vue-sonner'
import { getAuthHeaders } from '@/components/utils/auth' // ✅ ADD THIS
import type { 
  CreateRoomTypeRequest,
  AddRoomTypesToPropertyRequest,
  RoomTypeResponse,
  PropertyDetailForRoomType
} from '@/components/interfaces/roomtype.interface'
import type { BaseResponseDTO } from '@/components/interfaces/common.response.interface'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export const useRoomTypeStore = defineStore('roomtype', () => {
  // State
  const roomTypes = ref<RoomTypeResponse[]>([])
  const currentProperty = ref<PropertyDetailForRoomType | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Actions
  const clearError = () => {
    error.value = null
  }

  const setLoading = (state: boolean) => {
    loading.value = state
  }

  const setError = (message: string) => {
    error.value = message
  }

  const fetchPropertyForRoomType = async (propertyId: string): Promise<PropertyDetailForRoomType> => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/property/updateroom/${propertyId}`
      console.log('🚀 Fetching property for room type from:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()
      console.log('🔐 Auth headers:', { 
        'Authorization': headers['Authorization'] ? `Bearer ${headers['Authorization'].substring(0, 20)}...` : 'MISSING',
        'Content-Type': headers['Content-Type']
      })

      const response = await fetch(url, {
        method: 'GET',
        headers  // ✅ USE auth headers
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`
        
        try {
          const errorData = await response.json()
          if (errorData.message) {
            errorMessage = errorData.message
          }
          console.error('❌ Error response body:', errorData)
        } catch (parseError) {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(errorMessage)
      }

      const data: BaseResponseDTO<PropertyDetailForRoomType> = await response.json()
      console.log('📊 Property detail for room type:', data)
      console.log('📊 Response data.data:', data.data) // ✅ Debug log

      if (!data.data) {
        throw new Error('Property not found')
      }

      // ✅ Log the propertyType we received
      console.log('✅ Property type from API:', {
        propertyType: data.data.propertyType,
        propertyId: data.data.propertyId,
        propertyName: data.data.propertyName
      })

      currentProperty.value = data.data

      // ✅ Success toast
      toast.success('Property Data Loaded! 🏨', {
        description: `Ready to add room types to ${data.data.propertyName}`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch property for room type'
      setError(message)
      console.error('❌ Error fetching property for room type:', err)

      // ✅ Error toast
      toast.error('Failed to Load Property Data', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  const addRoomTypesToProperty = async (
    requestData: AddRoomTypesToPropertyRequest
  ): Promise<RoomTypeResponse[]> => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/property/updateroom`
      
      // ✅ UPDATED: Include propertyType di request body
      const requestBody = {
        propertyId: requestData.propertyId,
        propertyType: requestData.propertyType, // ✅ ADD: propertyType from backend DTO
        roomTypes: requestData.roomTypes
      }

      console.log('🚀 Adding room types to property at:', url)
      console.log('📤 Request body:', requestBody)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()
      console.log('🔐 Auth headers:', { 
        'Authorization': headers['Authorization'] ? `Bearer ${headers['Authorization'].substring(0, 20)}...` : 'MISSING'
      })

      const response = await fetch(url, {
        method: 'PUT',
        headers,  // ✅ USE auth headers
        body: JSON.stringify(requestBody)
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`
        
        try {
          const errorData = await response.json()
          if (errorData.message) {
            errorMessage = errorData.message
          }
          console.error('❌ Error response body:', errorData)
        } catch (parseError) {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(errorMessage)
      }

      const data: BaseResponseDTO<RoomTypeResponse[]> = await response.json()
      console.log('📊 Created room types:', data)

      if (!data.data) {
        throw new Error('Failed to create room types')
      }

      roomTypes.value = [...roomTypes.value, ...data.data]

      // ✅ Success toast
      const roomTypeCount = data.data.length
      const totalRooms = data.data.reduce((total, roomType) => total + (roomType.unit || 0), 0)
      const propertyName = currentProperty.value?.propertyName || 'Property'

      toast.success('Room Types Added Successfully! 🛏️', {
        description: `Added ${roomTypeCount} room types with ${totalRooms} rooms to ${propertyName}`,
        action: {
          label: 'View Property',
          onClick: () => {
            window.open(`/property/${requestData.propertyId}`, '_blank')
          }
        }
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to add room types to property'
      setError(message)
      console.error('❌ Error adding room types:', err)

      toast.error('Failed to Add Room Types', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // Utility functions
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getTypeDisplayName = (type: number): string => {
    switch (type) {
      case 1: return 'Hotel'
      case 2: return 'Villa'
      case 3: return 'Apartment'
      default: return 'Other'
    }
  }

  return {
    // State
    roomTypes,
    currentProperty,
    loading,
    error,

    // Actions
    clearError,
    fetchPropertyForRoomType,
    addRoomTypesToProperty,

    // Utils
    formatCurrency,
    getTypeDisplayName
  }
})