import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import { getAuthHeaders } from '@/utils/auth'  // ✅ ADD
import type { 
  PropertyResponse, 
  PropertyDetailResponse,
  PropertyDetailUpdateResponse,
  CreatePropertyRequest,
  UpdatePropertyRequest
} from '@/interfaces/property.interface'
import type { BaseResponseDTO } from '@/interfaces/common.response.interface'
import { useProvinceStore } from '@/stores/province/province.store' // ✅ ADD


const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
const provinceStore = useProvinceStore()
export const usePropertyStore = defineStore('property', () => {
  // State
  const properties = ref<PropertyResponse[]>([])
  const currentProperty = ref<PropertyDetailResponse | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Computed
  const totalProperties = computed(() => properties.value.length)
  const activeProperties = computed(() => 
    properties.value.filter(p => p.activeStatus === 1)
  )
  const propertiesByType = computed(() => (type: number) => 
    properties.value.filter(p => p.type === type)
  )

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

  // ✅ Fetch all properties
  const fetchAllProperties = async (filters?: {
    type?: number
    activeStatus?: number
    search?: string
    province?: string  // ✅ ADD: Province code
  }) => {
    try {
      setLoading(true)
      clearError()

      let url = `${API_BASE_URL}/property`
      const params = new URLSearchParams()

      if (filters?.type !== undefined) {
        params.append('type', filters.type.toString())
      }
      if (filters?.activeStatus !== undefined) {
        params.append('activeStatus', filters.activeStatus.toString())
      }
      if (filters?.search) {
        params.append('search', filters.search)
      }
      // ✅ ADD: Province parameter
      if (filters?.province) {
        console.log('🌏 Adding province filter:', filters.province)
        const provinceInt = provinceStore.getProvinceIntegerByCode(filters.province)
        if (provinceInt) {
          params.append('province', provinceInt.toString())
          console.log('✅ Province code:', filters.province, '→ integer:', provinceInt)
        }
      }

      if (params.toString()) {
        url += `?${params.toString()}`
      }

      console.log('🚀 Fetching properties from:', url)
      console.log('📊 Filter params:', Object.fromEntries(params.entries()))

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'GET',
        headers
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: BaseResponseDTO<PropertyResponse[]> = await response.json()
      console.log('📊 Properties data:', data)

      // ✅ Fix: Handle berbagai format response
      let propertiesData: PropertyResponse[] = []

      if (data.data && Array.isArray(data.data)) {
        // Standard response format: { status: 200, data: [...] }
        propertiesData = data.data
      } else if (Array.isArray(data)) {
        // Direct array response: [...]
        propertiesData = data
      } else if (data.status === 200) {
        // Response dengan status 200 tapi data kosong
        propertiesData = []
      } else {
        // Hanya throw error jika benar-benar ada masalah response
        console.warn('⚠️ Unexpected response format:', data)
        propertiesData = []
      }

      properties.value = propertiesData

      // ✅ Fix: Jangan show error toast untuk empty data
      if (propertiesData.length > 0) {
        toast.success('Properties Loaded Successfully! 🏨', {
          description: `Found ${propertiesData.length} properties${filters?.search ? ` matching "${filters.search}"` : ''}`
        })
      } else {
        // ✅ Silent untuk empty state - UI akan handle sendiri
        console.log('📋 No properties found - showing empty state')
      }

      return propertiesData

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch properties'
      setError(message)
      console.error('❌ Error fetching properties:', err)

      // ✅ Only show error toast for real errors
      toast.error('Failed to Load Properties', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Fetch property by ID
  const fetchPropertyById = async (id: string, checkInDate?: string, checkOutDate?: string) => {
    try {
      setLoading(true)
      clearError()

      let url = `${API_BASE_URL}/property/${id}`
      const params = new URLSearchParams()

      if (checkInDate && checkInDate.trim()) {
        params.append('checkInDate', checkInDate.trim())
      }
      if (checkOutDate && checkOutDate.trim()) {
        params.append('checkOutDate', checkOutDate.trim())
      }

      if (params.toString()) {
        url += `?${params.toString()}`
      }

      console.log('🚀 Fetching property detail from:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'GET',
        headers  // ✅ USE auth headers
      })

      console.log('📡 Response status:', response.status)
      console.log('📡 Response headers:', Object.fromEntries(response.headers.entries()))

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

      const data: BaseResponseDTO<PropertyDetailResponse> = await response.json()
      console.log('📊 Property detail data:', data)
      
      // Debug room types and rooms data
      if (data.data?.roomTypes) {
        console.log('🏨 Room Types found:', data.data.roomTypes.length)
        data.data.roomTypes.forEach((roomType, index) => {
          console.log(`🏨 Room Type ${index + 1}:`, {
            id: roomType.roomTypeId,
            name: roomType.name,
            description: roomType.description,
            price: roomType.price,
            roomsCount: roomType.rooms?.length || 0,
            rooms: roomType.rooms
          })
          
          if (roomType.rooms) {
            roomType.rooms.forEach((room, roomIndex) => {
              console.log(`🛏️ Room ${roomIndex + 1}:`, {
                roomId: room.roomId,
                name: room.name,
                status: room.status,
                statusText: room.status === 1 ? 'Available' : 'Not Available'
              })
            })
          }
        })
      } else {
        console.log('❌ No room types found in response')
      }

      if (!data.data) {
        throw new Error('Property not found')
      }

      currentProperty.value = data.data

      // ✅ Success toast - only show if date filter applied
      if (checkInDate && checkOutDate) {
        const availableRooms = data.data.roomTypes?.reduce((total, roomType) => {
          return total + (roomType.rooms?.filter(room => room.status === 1).length || 0)
        }, 0) || 0

        const totalRooms = data.data.roomTypes?.reduce((total, roomType) => {
          return total + (roomType.rooms?.length || 0)
        }, 0) || 0

        toast.info('Room Availability Updated 📅', {
          description: `${availableRooms} of ${totalRooms} rooms available for ${checkInDate} - ${checkOutDate}`
        })
      } else {
        // ✅ Success toast for property detail loaded
        toast.success(`Property Details Loaded! 🏨`, {
          description: `${data.data.propertyName} - ${data.data.totalRoom} rooms available`
        })
      }

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch property details'
      setError(message)
      console.error('❌ Error fetching property detail:', err)

      // ✅ Error toast
      toast.error('Failed to Load Property Details', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  const fetchPropertyForUpdate = async (id: string) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/property/update/${id}`
      console.log('🚀 Fetching property for update from:', url)

      // ✅ FIX: Add getAuthHeaders() here!
      const headers = getAuthHeaders()
      console.log('🔐 Auth headers:', headers)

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

      const data: BaseResponseDTO<PropertyDetailUpdateResponse> = await response.json()
      console.log('📊 Property update data:', data)

      if (!data.data) {
        throw new Error('Property not found')
      }

      // ✅ Info toast
      toast.info('Property Data Loaded 📝', {
        description: `Ready to edit ${data.data.propertyName}`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch property for update'
      setError(message)
      console.error('❌ Error fetching property for update:', err)

      // ✅ Error toast
      toast.error('Failed to Load Property for Edit', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Create property
  const createProperty = async (propertyData: CreatePropertyRequest) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/property/create`
      console.log('🚀 Creating property at:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'POST',
        headers,  // ✅ USE auth headers
        body: JSON.stringify(propertyData)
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

      const data: BaseResponseDTO<PropertyResponse> = await response.json()
      console.log('📊 Created property:', data)

      if (!data.data) {
        throw new Error('Failed to create property')
      }

      // Refresh properties list
      await fetchAllProperties()

      // ✅ Success toast with action button
      toast.success('Property Created Successfully! 🎉', {
        description: `${data.data.name} has been created with ID: ${data.data.propertyId}`,
        action: {
          label: 'View Property',
          onClick: () => {
            window.open(`/property/${data.data?.propertyId}`, '_blank')
          }
        }
      })
      
      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create property'
      setError(message)
      console.error('❌ Error creating property:', err)

      // ✅ Error toast
      toast.error('Failed to Create Property', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  const fetchPropertyDetailForUpdate = async (id: string) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/property/update/${id}`
      console.log('🚀 Fetching property detail for update from:', url)

      // ✅ FIX: Add getAuthHeaders() here!
      const headers = getAuthHeaders()
      console.log('🔐 Auth headers:', headers)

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

      const data: BaseResponseDTO<PropertyDetailUpdateResponse> = await response.json()
      console.log('📊 Property detail update data:', data)

      if (!data.data) {
        throw new Error('Property not found')
      }

      // ✅ Info toast
      toast.info('Property Data Ready for Update 📝', {
        description: `Loaded ${data.data.propertyName} with ${data.data.roomTypes?.length || 0} room types`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch property for update'
      setError(message)
      console.error('❌ Error fetching property for update:', err)

      // ✅ Error toast
      toast.error('Failed to Load Property for Update', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Update property
  const updatePropertyWithRoomTypes = async (propertyData: UpdatePropertyRequest) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/property/update`
      console.log('🚀 Updating property at:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'PUT',
        headers,  // ✅ USE auth headers
        body: JSON.stringify(propertyData)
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

      const data: BaseResponseDTO<PropertyResponse> = await response.json()
      console.log('📊 Updated property:', data)

      if (!data.data) {
        throw new Error('Failed to update property')
      }

      // Refresh properties list and current property
      await fetchAllProperties()
      if (currentProperty.value?.propertyId === propertyData.propertyId) {
        await fetchPropertyById(propertyData.propertyId)
      }

      // ✅ Success toast
      toast.success('Property Updated Successfully! ✨', {
        description: `${data.data.name} has been updated with latest changes`
      })
      
      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update property'
      setError(message)
      console.error('❌ Error updating property:', err)

      // ✅ Error toast
      toast.error('Failed to Update Property', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Delete property
  const deleteProperty = async (id: string) => {
    try {
      setLoading(true)
      clearError()

      // Get property name before deletion for toast
      const propertyToDelete = properties.value.find(p => p.propertyId === id)
      const propertyName = propertyToDelete?.name || 'Property'

      const url = `${API_BASE_URL}/property/delete/${id}`
      console.log('🚀 Deleting property at:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'DELETE',
        headers  // ✅ USE auth headers
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`)
      }

      const data: BaseResponseDTO<PropertyResponse> = await response.json()
      console.log('📊 Deleted property:', data)

      // Remove from local state
      properties.value = properties.value.filter(p => p.propertyId !== id)
      if (currentProperty.value?.propertyId === id) {
        currentProperty.value = null
      }

      // ✅ Success toast
      toast.success('Property Deleted Successfully! 🗑️', {
        description: `${propertyName} has been permanently removed from the system`
      })
      
      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete property'
      setError(message)
      console.error('❌ Error deleting property:', err)

      // ✅ Error toast
      toast.error('Failed to Delete Property', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // Utility functions
  const getTypeDisplayName = (type: number): string => {
    switch (type) {
      case 1: return 'Hotel'
      case 2: return 'Villa'
      case 3: return 'Apartment'
      default: return 'Other'
    }
  }

  const getStatusDisplayName = (activeStatus: number): string => {
    switch (activeStatus) {
      case 0: return 'Inactive'
      case 1: return 'Active'
      default: return 'Unknown'
    }
  }

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString)
      return new Intl.DateTimeFormat('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date)
    } catch {
      return dateString
    }
  }

  return {
    // State
    properties,
    currentProperty,
    loading,
    error,

    // Computed
    totalProperties,
    activeProperties,
    propertiesByType,

    // Actions
    clearError,
    fetchAllProperties,
    fetchPropertyById,
    fetchPropertyForUpdate,
    createProperty,
    deleteProperty,
    fetchPropertyDetailForUpdate,
    updatePropertyWithRoomTypes,

    // Utils
    getTypeDisplayName,
    getStatusDisplayName,
    formatCurrency,
    formatDate
  }
})