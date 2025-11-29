import { defineStore } from 'pinia'
import { ref, computed, readonly } from 'vue'
import { toast } from 'vue-sonner'
import { getAuthHeaders } from '@/utils/auth'  // ✅ ADD
import type {
  AccommodationBookingResponse,
  AccommodationBookingDetailResponse,
  CreateAccommodationBookingRequest,
  UpdateAccommodationBookingRequest,
  PaymentStatusAccommodationBookingRequest,
  PropertyOption,
  RoomTypeOption,
  RoomOption
} from '@/interfaces/accommodationbooking.interface'
import type { BaseResponseDTO } from '@/interfaces/common.response.interface'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'
const API_KEY = import.meta.env.VITE_API_KEY_BE

export const useAccommodationBookingStore = defineStore('accommodationBooking', () => {
  // State
  const bookings = ref<AccommodationBookingResponse[]>([])
  const currentBooking = ref<AccommodationBookingDetailResponse | null>(null)
  const availableProperties = ref<PropertyOption[]>([])
  const availableRoomTypes = ref<RoomTypeOption[]>([])
  const availableRooms = ref<RoomOption[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Computed
  const totalBookings = computed(() => bookings.value.length)
  const bookingsByStatus = computed(() => (status: number) => 
    bookings.value.filter(b => b. status === status)
  )
  
  const confirmedBookings = computed(() => bookingsByStatus.value(1))
  const waitingBookings = computed(() => bookingsByStatus.value(0))
  const cancelledBookings = computed(() => bookingsByStatus.value(2))
  const doneBookings = computed(() => bookingsByStatus.value(4))
  const refundRequestBookings = computed(() => bookingsByStatus.value(3))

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

  // ✅ Fetch all bookings
  const fetchAllBookings = async (filters?: {
    status?: number
    search?: string
  }) => {
    try {
      setLoading(true)
      clearError()

      let url = `${API_BASE_URL}/bookings`
      const params = new URLSearchParams()

      if (filters?.status !== undefined && filters.status !== -1) {
        params.append('status', filters.status.toString())
      }
      
      if (filters?.search && filters.search.trim()) {
        params.append('search', filters.search.trim())
      }

      if (params.toString()) {
        url += `?${params.toString()}`
      }

      console.log('🚀 Fetching bookings from:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'GET',
        headers  // ✅ USE auth headers
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: BaseResponseDTO<AccommodationBookingResponse[]> = await response.json()
      console.log('📊 Bookings data:', data)

      // ✅ Fix: Handle berbagai format response
      let bookingsData: AccommodationBookingResponse[] = []

      if (data.data && Array.isArray(data.data)) {
        // Standard response format: { status: 200, data: [...] }
        bookingsData = data.data
      } else if (Array.isArray(data)) {
        // Direct array response: [...]
        bookingsData = data
      } else if (data.status === 200) {
        // Response dengan status 200 tapi data kosong
        bookingsData = []
      } else {
        // Hanya throw error jika benar-benar ada masalah response
        console.warn('⚠️ Unexpected response format:', data)
        bookingsData = []
      }

      bookings.value = bookingsData

      // ✅ Fix: Jangan show error toast untuk empty data
      if (bookingsData.length > 0) {
        toast.success('Bookings Loaded Successfully! 📋', {
          description: `Found ${bookingsData.length} bookings${filters?.search ? ` matching "${filters.search}"` : ''}`
        })
      } else {
        // ✅ Silent untuk empty state - UI akan handle sendiri
        console.log('📋 No bookings found - showing empty state')
      }

      return bookingsData

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch bookings'
      setError(message)
      console.error('❌ Error fetching bookings:', err)

      // ✅ Only show error toast for real errors
      toast.error('Failed to Load Bookings', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Fetch booking by ID
  const fetchBookingById = async (id: string) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/bookings/${id}`
      console.log('🚀 Fetching booking detail from:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'GET',
        headers  // ✅ USE auth headers
      })

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`
        
        try {
          const errorData = await response.json()
          if (errorData.message) {
            errorMessage = errorData.message
          }
        } catch (parseError) {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(errorMessage)
      }

      const data: BaseResponseDTO<AccommodationBookingDetailResponse> = await response.json()
      console.log('📊 Booking detail data:', data)

      if (!data.data) {
        throw new Error('Booking not found')
      }

      currentBooking.value = data.data

      // ✅ Success toast
      toast.success('Booking Details Loaded! 📋', {
        description: `${data.data.propertyName} - ${data.data.roomName} (${data.data.bookingId})`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch booking details'
      setError(message)
      console.error('❌ Error fetching booking detail:', err)

      // ✅ Error toast
      toast.error('Failed to Load Booking Details', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Fetch available properties
  const fetchAvailableProperties = async (): Promise<PropertyOption[]> => {
    try {
      loading.value = true
      error.value = null

      console.log('🔄 Fetching available properties from API...')

      const url = `${import.meta.env.VITE_API_URL || 'http://localhost:8080/api'}/bookings/create`
      console.log('📡 API URL:', url)

      // ✅ PENTING: Get auth headers dengan JWT token
      const headers = getAuthHeaders()
      console.log('🔐 Headers:', { 
        'Content-Type': headers['Content-Type'],
        'Authorization': headers['Authorization'] ? '✅ JWT Token Present' : '❌ Missing'
      })

      const response = await fetch(url, {
        method: 'GET',
        headers  // ✅ JWT token HARUS ada di sini
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('📦 Properties API response:', data)

      // ✅ Fix: Check data.status === 200 (bukan data.success)
      if (data.status === 200 && data.data && Array.isArray(data.data)) {
        availableProperties.value = data.data
        console.log('✅ Properties loaded successfully:', availableProperties.value.length)
        console.log('📋 Properties data:', availableProperties.value)
        
        toast.success('Properties Loaded! 🏨', {
          description: `Found ${availableProperties.value.length} available properties`
        })
        
        return data.data
      } else {
        console.error('❌ Invalid response format:', data)
        throw new Error('Invalid response format - expected { status: 200, data: [...] }')
      }

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch properties'
      error.value = message
      console.error('❌ Error fetching properties:', err)
      
      toast.error('Failed to Load Properties', {
        description: message
      })
      
      throw err
    } finally {
      loading.value = false
    }
  }

  // ✅ Fetch room types by property
  const fetchRoomTypesByProperty = async (propertyId: string): Promise<RoomTypeOption[]> => {
    try {
      loading.value = true
      error.value = null

      console.log('🔄 Fetching room types for property:', propertyId)

      const url = `${import.meta.env.VITE_API_URL || 'http://localhost:8080/api'}/bookings/roomtypes/${propertyId}`
      console.log('📡 API URL:', url)

      // ✅ PENTING: Get auth headers dengan JWT token
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'GET',
        headers  // ✅ JWT token HARUS ada di sini
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('📦 Room types API response:', data)

      // ✅ Fix: Check data.status === 200 (bukan data.success)
      if (data.status === 200 && data.data && Array.isArray(data.data)) {
        availableRoomTypes.value = data.data
        console.log('✅ Room types loaded successfully:', availableRoomTypes.value.length)
        console.log('📋 Room types data:', availableRoomTypes.value)
        
        toast.success('Room Types Loaded! 🏠', {
          description: `Found ${availableRoomTypes.value.length} room types for this property`
        })
        
        return data.data
      } else {
        console.error('❌ Invalid response format:', data)
        throw new Error('Invalid response format - expected { status: 200, data: [...] }')
      }

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch room types'
      error.value = message
      console.error('❌ Error fetching room types:', err)
      
      toast.error('Failed to Load Room Types', {
        description: message
      })
      
      throw err
    } finally {
      loading.value = false
    }
  }

  // ✅ Fetch available rooms
  const fetchAvailableRooms = async (
    roomTypeId: string, 
    checkIn: string, 
    checkOut: string,
    excludeBookingId?: string
  ): Promise<RoomOption[]> => {
    try {
      loading.value = true
      error.value = null

      console.log('🔄 Fetching available rooms:', { roomTypeId, checkIn, checkOut, excludeBookingId })

      let url = `${import.meta.env.VITE_API_URL || 'http://localhost:8080/api'}/bookings/rooms/${roomTypeId}?checkIn=${checkIn}&checkOut=${checkOut}`
      
      if (excludeBookingId) {
        url += `&excludeBookingId=${excludeBookingId}`
      }
      
      console.log('📡 API URL:', url)

      // ✅ PENTING: Get auth headers dengan JWT token
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'GET',
        headers  // ✅ JWT token HARUS ada di sini
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('📦 Available rooms API response:', data)

      // ✅ Fix: Check data.status === 200 (bukan data.success)
      if (data.status === 200 && data.data && Array.isArray(data.data)) {
        availableRooms.value = data.data
        console.log('✅ Available rooms loaded successfully:', availableRooms.value.length)
        console.log('📋 Available rooms data:', availableRooms.value)
        
        const excludeText = excludeBookingId ? ' (excluding current booking)' : ''
        toast.success('Available Rooms Loaded! 🛏️', {
          description: `Found ${availableRooms.value.length} available rooms for selected dates${excludeText}`
        })
        
        return data.data
      } else {
        console.error('❌ Invalid response format:', data)
        throw new Error('Invalid response format - expected { status: 200, data: [...] }')
      }

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch available rooms'
      error.value = message
      console.error('❌ Error fetching available rooms:', err)
      
      toast.error('Failed to Load Available Rooms', {
        description: message
      })
      
      throw err
    } finally {
      loading.value = false
    }
  }

  // ✅ Create booking
  const createBooking = async (bookingData: CreateAccommodationBookingRequest) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/bookings/create`
      console.log('🚀 Creating booking at:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'POST',
        headers,  // ✅ USE auth headers
        body: JSON.stringify(bookingData)
      })

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`
        
        try {
          const errorData = await response.json()
          if (errorData.message) {
            errorMessage = errorData.message
          }
        } catch (parseError) {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(errorMessage)
      }

      const data: BaseResponseDTO<AccommodationBookingResponse> = await response.json()

      if (!data.data) {
        throw new Error('Failed to create booking')
      }

      // Refresh bookings list
      await fetchAllBookings()

      // ✅ Success toast with action
      toast.success('Booking Created Successfully! 🎉', {
        description: `${data.data.propertyName} - ${data.data.roomName} (${data.data.bookingId})`,
        action: {
          label: 'View Booking',
          onClick: () => window.open(`/bookings/${data.data?.bookingId}`, '_blank')
        }
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create booking'
      setError(message)
      console.error('❌ Error creating booking:', err)

      // ✅ Error toast
      toast.error('Failed to Create Booking', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Update booking
  const updateBooking = async (bookingData: UpdateAccommodationBookingRequest) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/bookings/update`
      console.log('🚀 Updating booking at:', url)

      // ✅ ADD: Get auth headers
      const headers = getAuthHeaders()

      const response = await fetch(url, {
        method: 'PUT',
        headers,  // ✅ USE auth headers
        body: JSON.stringify(bookingData)
      })

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`
        
        try {
          const errorData = await response.json()
          if (errorData.message) {
            errorMessage = errorData.message
          }
        } catch (parseError) {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(errorMessage)
      }

      const data: BaseResponseDTO<AccommodationBookingDetailResponse> = await response.json()

      if (!data.data) {
        throw new Error('Failed to update booking')
      }

      // Update current booking and refresh list
      currentBooking.value = data.data
      await fetchAllBookings()

      // ✅ Success toast
      toast.success('Booking Updated Successfully! ✨', {
        description: `${data.data.propertyName} - ${data.data.roomName} has been updated`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update booking'
      setError(message)
      console.error('❌ Error updating booking:', err)

      // ✅ Error toast
      toast.error('Failed to Update Booking', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Pay booking
  const payBooking = async (bookingId: string) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/bookings/status/pay`
      console.log('🚀 Processing payment at:', url)
      console.log('🔑 Using API Key:', API_KEY ? '✅ Present' : '❌ Missing')

      // ✅ ADD: Get auth headers
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY || ''
      }

      const requestData: PaymentStatusAccommodationBookingRequest = {
        bookingAccommmodationId: bookingId
      }

      const response = await fetch(url, {
        method: 'PUT',
        headers,  // ✅ USE auth headers
        body: JSON.stringify(requestData)
      })

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`
        
        try {
          const errorData = await response.json()
          if (errorData.message) {
            errorMessage = errorData.message
          }
        } catch (parseError) {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(errorMessage)
      }

      const data: BaseResponseDTO<AccommodationBookingDetailResponse> = await response.json()

      if (!data.data) {
        throw new Error('Failed to process payment')
      }

      // Update current booking and refresh list
      currentBooking.value = data.data
      await fetchAllBookings()

      // ✅ Success toast
      toast.success('Payment Processed Successfully! 💳', {
        description: `Payment confirmed for ${data.data.propertyName} - ${data.data.roomName}`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to process payment'
      setError(message)
      console.error('❌ Error processing payment:', err)

      // ✅ Error toast
      toast.error('Payment Processing Failed', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Cancel booking
  const cancelBooking = async (bookingId: string) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/bookings/status/cancel`
      console.log('🚀 Cancelling booking at:', url)
      console.log('🔑 Using API Key:', API_KEY ? '✅ Present' : '❌ Missing')

      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY || ''
      }

      const requestData: PaymentStatusAccommodationBookingRequest = {
        bookingAccommmodationId: bookingId
      }

      const response = await fetch(url, {
        method: 'PUT',
        headers,  // ✅ USE auth headers
        body: JSON.stringify(requestData)
      })

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`
        
        try {
          const errorData = await response.json()
          if (errorData.message) {
            errorMessage = errorData.message
          }
        } catch (parseError) {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(errorMessage)
      }

      const data: BaseResponseDTO<AccommodationBookingDetailResponse> = await response.json()

      if (!data.data) {
        throw new Error('Failed to cancel booking')
      }

      // Update current booking and refresh list
      currentBooking.value = data.data
      await fetchAllBookings()

      // ✅ Success toast
      toast.success('Booking Cancelled Successfully! ❌', {
        description: `${data.data.propertyName} - ${data.data.roomName} has been cancelled`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to cancel booking'
      setError(message)
      console.error('❌ Error cancelling booking:', err)

      // ✅ Error toast
      toast.error('Failed to Cancel Booking', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // ✅ Refund booking
  // const refundBooking = async (bookingId: string) => {
  //   try {
  //     setLoading(true)
  //     clearError()

  //     const url = `${API_BASE_URL}/bookings/status/refund`
  //     console.log('🚀 Processing refund at:', url)

  //     // ✅ ADD: Get auth headers
  //     const headers = getAuthHeaders()

  //     const requestData: PaymentStatusAccommodationBookingRequest = {
  //       bookingAccommmodationId: bookingId
  //     }

  //     const response = await fetch(url, {
  //       method: 'POST',
  //       headers,  // ✅ USE auth headers
  //       body: JSON.stringify(requestData)
  //     })

  //     if (!response.ok) {
  //       let errorMessage = `HTTP error! status: ${response.status}`
        
  //       try {
  //         const errorData = await response.json()
  //         if (errorData.message) {
  //           errorMessage = errorData.message
  //         }
  //       } catch (parseError) {
  //         console.error('❌ Could not parse error response')
  //       }
        
  //       throw new Error(errorMessage)
  //     }

  //     const data: BaseResponseDTO<AccommodationBookingDetailResponse> = await response.json()

  //     if (!data.data) {
  //       throw new Error('Failed to process refund')
  //     }

  //     // Update current booking and refresh list
  //     currentBooking.value = data.data
  //     await fetchAllBookings()

  //     // ✅ Success toast
  //     toast.success('Refund Processed Successfully! 💰', {
  //       description: `Refund completed for ${data.data.propertyName} - ${data.data.roomName}`
  //     })

  //     return data.data

  //   } catch (err) {
  //     const message = err instanceof Error ? err.message : 'Failed to process refund'
  //     setError(message)
  //     console.error('❌ Error processing refund:', err)

  //     // ✅ Error toast
  //     toast.error('Refund Processing Failed', {
  //       description: message
  //     })

  //     throw err
  //   } finally {
  //     setLoading(false)
  //   }
  // }

  // Utility functions
  const getStatusDisplayName = (status: number): string => {
    switch (status) {
      case 0: return 'Waiting for Payment'
      case 1: return 'Payment Confirmed'
      case 2: return 'Cancelled'
      case 3: return 'Request Refund'
      case 4: return 'Done'
      default: return 'Unknown'
    }
  }

  const getStatusColor = (status: number): string => {
    switch (status) {
      case 0: return 'text-yellow-600 bg-yellow-100'
      case 1: return 'text-green-600 bg-green-100'
      case 2: return 'text-red-600 bg-red-100'
      case 3: return 'text-purple-600 bg-purple-100'
      case 4: return 'text-blue-600 bg-blue-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const formatDateTime = (dateString: string): string => {
    try {
      const date = new Date(dateString)
      return new Intl.DateTimeFormat('id-ID', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(date)
    } catch {
      return dateString
    }
  }

  const fetchBookingForUpdate = async (id: string) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/bookings/update/${id}`
      console.log('🚀 Fetching booking for update from:', url)

      // ✅ PENTING: Get auth headers dengan JWT token
      const headers = getAuthHeaders()
      console.log('🔐 Headers:', { 
        'Content-Type': headers['Content-Type'],
        'Authorization': headers['Authorization'] ? '✅ JWT Token Present' : '❌ Missing'
      })
      
      const response = await fetch(url, {
        method: 'GET',
        headers  // ✅ JWT token HARUS ada di sini
      })

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`
        
        try {
          const errorData = await response.json()
          if (errorData.message) {
            errorMessage = errorData.message
          }
        } catch (parseError) {
          console.error('❌ Could not parse error response')
        }
        
        throw new Error(errorMessage)
      }

      const data: BaseResponseDTO<AccommodationBookingDetailResponse> = await response.json()
      console.log('📊 Booking for update data:', data)

      if (!data.data) {
        throw new Error('Booking not found')
      }

      currentBooking.value = data.data

      // ✅ Success toast
      toast.success('Booking Details Loaded for Update! 📋', {
        description: `${data.data.propertyName} - ${data.data.roomName} (${data.data.bookingId})`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch booking details for update'
      setError(message)
      console.error('❌ Error fetching booking for update:', err)

      // ✅ Error toast
      toast.error('Failed to Load Booking for Update', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  return {
    // State
    bookings,
    currentBooking,
    loading,
    error,

    // Computed
    totalBookings,
    bookingsByStatus,
    confirmedBookings,
    waitingBookings,
    cancelledBookings,
    doneBookings,
    refundRequestBookings,

    // Actions
    clearError,
    fetchAllBookings,
    fetchBookingById,
    fetchAvailableProperties,
    fetchRoomTypesByProperty,
    fetchAvailableRooms,
    createBooking,
    updateBooking,
    payBooking,
    cancelBooking,
    // refundBooking,
    fetchBookingForUpdate,

    // Utils
    getStatusDisplayName,
    getStatusColor,
    formatCurrency,
    formatDateTime,

    // Readonly properties
    availableProperties: readonly(availableProperties),
    availableRoomTypes: readonly(availableRoomTypes),
    availableRooms: readonly(availableRooms)
  }
})