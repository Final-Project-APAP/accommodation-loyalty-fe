import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner' // ✅ Import vue-sonner
import type {
  AccommodationBookingResponse,
  AccommodationBookingDetailResponse,
  CreateAccommodationBookingRequest,
  UpdateAccommodationBookingRequest,
  PaymentStatusAccommodationBookingRequest,
  PropertyOption,
  RoomTypeOption,
  RoomOption,
  CreateAccommodationBookingDetail
} from '@/components/interfaces/accommodationbooking.interface'
import type { BaseResponseDTO } from '@/components/interfaces/common.response.interface'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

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
    bookings.value.filter(b => b. status === status) // ✅ Changed from 'status' to 'bookingStatus'
  )
  
  const confirmedBookings = computed(() => bookingsByStatus.value(1))
  const waitingBookings = computed(() => bookingsByStatus.value(0))
  const cancelledBookings = computed(() => bookingsByStatus.value(2))
  const doneBookings = computed(() => bookingsByStatus.value(3))
  const refundRequestBookings = computed(() => bookingsByStatus.value(4))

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

  // ==================== API CALLS ====================

  /**
   * GET /api/bookings - Get all bookings with filters
   */
  const fetchAllBookings = async (filters?: {
    status?: number
    search?: string
  }) => {
    try {
      setLoading(true)
      clearError()

      let url = `${API_BASE_URL}/api/bookings`
      const params = new URLSearchParams()

      // ✅ Fix: Ubah kondisi status filter - sama persis seperti property
      if (filters?.status !== undefined && filters.status !== -1) {
        params.append('status', filters.status.toString())
      }
      
      // ✅ Search filter - sama seperti property
      if (filters?.search && filters.search.trim()) {
        params.append('search', filters.search.trim())
      }

      if (params.toString()) {
        url += `?${params.toString()}`
      }

      console.log('🚀 Fetching bookings from:', url)

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: BaseResponseDTO<AccommodationBookingResponse[]> = await response.json()
      console.log('📊 Bookings data:', data)

      if (!data.data) {
        throw new Error('No data received')
      }

      bookings.value = data.data

      // ✅ Success toast
      toast.success('Bookings Loaded Successfully! 📋', {
        description: `Found ${data.data.length} bookings${filters?.search ? ` matching "${filters.search}"` : ''}`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch bookings'
      setError(message)
      console.error('❌ Error fetching bookings:', err)

      // ✅ Error toast
      toast.error('Failed to Load Bookings', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  /**
   * GET /api/bookings/{id} - Get booking detail by ID
   */
  const fetchBookingById = async (id: string) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/api/bookings/${id}`
      console.log('🚀 Fetching booking detail from:', url)

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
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

  /**
   * GET /api/bookings/create - Get available properties for booking
   */
  const fetchAvailableProperties = async () => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/api/bookings/create`
      console.log('🚀 Fetching available properties from:', url)

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: BaseResponseDTO<PropertyOption[]> = await response.json()
      console.log('📊 Available properties:', data)

      if (!data.data) {
        throw new Error('No properties available')
      }

      availableProperties.value = data.data

      // ✅ Success toast
      toast.success('Properties Loaded! 🏨', {
        description: `Found ${data.data.length} available properties`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch available properties'
      setError(message)
      console.error('❌ Error fetching properties:', err)

      // ✅ Error toast
      toast.error('Failed to Load Properties', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  /**
   * GET /api/bookings/roomtypes/{propertyId} - Get room types by property
   */
  const fetchRoomTypesByProperty = async (propertyId: string) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/api/bookings/roomtypes/${propertyId}`
      console.log('🚀 Fetching room types from:', url)

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: BaseResponseDTO<RoomTypeOption[]> = await response.json()
      console.log('📊 Room types:', data)

      if (!data.data) {
        throw new Error('No room types available')
      }

      availableRoomTypes.value = data.data

      // ✅ Success toast
      toast.info('Room Types Loaded! 🛏️', {
        description: `Found ${data.data.length} room types for this property`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch room types'
      setError(message)
      console.error('❌ Error fetching room types:', err)

      // ✅ Error toast
      toast.error('Failed to Load Room Types', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  /**
   * GET /api/bookings/rooms/{roomTypeId} - Get available rooms
   */
  const fetchAvailableRooms = async (roomTypeId: string, checkIn: string, checkOut: string) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/api/bookings/rooms/${roomTypeId}?checkIn=${checkIn}&checkOut=${checkOut}`
      console.log('🚀 Fetching available rooms from:', url)

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: BaseResponseDTO<RoomOption[]> = await response.json()
      console.log('📊 Available rooms:', data)

      if (!data.data) {
        throw new Error('No rooms available for selected dates')
      }

      availableRooms.value = data.data

      // ✅ Success toast
      toast.success('Available Rooms Found! 🛏️', {
        description: `${data.data.length} rooms available for ${checkIn} - ${checkOut}`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch available rooms'
      setError(message)
      console.error('❌ Error fetching rooms:', err)

      // ✅ Error toast
      toast.error('No Rooms Available', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  /**
   * POST /api/bookings/create - Create new booking
   */
  const createBooking = async (bookingData: CreateAccommodationBookingRequest) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/api/bookings/create`
      console.log('🚀 Creating booking at:', url)

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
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

  /**
   * PUT /api/bookings/update - Update booking
   */
  const updateBooking = async (bookingData: UpdateAccommodationBookingRequest) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/api/bookings/update`
      console.log('🚀 Updating booking at:', url)

      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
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

  /**
   * POST /api/bookings/status/pay - Pay booking
   */
  const payBooking = async (bookingId: string) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/api/bookings/status/pay`
      console.log('🚀 Processing payment at:', url)

      const requestData: PaymentStatusAccommodationBookingRequest = {
        bookingAccommmodationId: bookingId
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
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

  /**
   * POST /api/bookings/status/cancel - Cancel booking
   */
  const cancelBooking = async (bookingId: string) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/api/bookings/status/cancel`
      console.log('🚀 Cancelling booking at:', url)

      const requestData: PaymentStatusAccommodationBookingRequest = {
        bookingAccommmodationId: bookingId
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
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

  /**
   * POST /api/bookings/status/refund - Refund booking
   */
  const refundBooking = async (bookingId: string) => {
    try {
      setLoading(true)
      clearError()

      const url = `${API_BASE_URL}/api/bookings/status/refund`
      console.log('🚀 Processing refund at:', url)

      const requestData: PaymentStatusAccommodationBookingRequest = {
        bookingAccommmodationId: bookingId
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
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
        throw new Error('Failed to process refund')
      }

      // Update current booking and refresh list
      currentBooking.value = data.data
      await fetchAllBookings()

      // ✅ Success toast
      toast.success('Refund Processed Successfully! 💰', {
        description: `Refund completed for ${data.data.propertyName} - ${data.data.roomName}`
      })

      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to process refund'
      setError(message)
      console.error('❌ Error processing refund:', err)

      // ✅ Error toast
      toast.error('Refund Processing Failed', {
        description: message
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  // Utility functions
  const getStatusDisplayName = (status: number): string => {
    switch (status) {
      case 0: return 'Waiting for Payment'
      case 1: return 'Payment Confirmed'
      case 2: return 'Cancelled'
      case 3: return 'Done'
      case 4: return 'Request Refund'
      default: return 'Unknown'
    }
  }

  const getStatusColor = (status: number): string => {
    switch (status) {
      case 0: return 'text-yellow-600 bg-yellow-100'
      case 1: return 'text-green-600 bg-green-100'
      case 2: return 'text-red-600 bg-red-100'
      case 3: return 'text-blue-600 bg-blue-100'
      case 4: return 'text-purple-600 bg-purple-100'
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

  return {
    // State
    bookings,
    currentBooking,
    availableProperties,
    availableRoomTypes,
    availableRooms,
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
    refundBooking,

    // Utils
    getStatusDisplayName,
    getStatusColor,
    formatCurrency,
    formatDateTime
  }
})