import { ref } from 'vue'
import { defineStore } from 'pinia'
import { toast } from 'vue-sonner' // ✅ Import vue-sonner
import type { BaseResponseDTO } from '@/components/interfaces/common.response.interface'

// ✅ Interface sesuai backend CreateRoomMaintenanceDTO
interface CreateRoomMaintenanceRequest {
  roomId: string
  maintenanceStart: string // LocalDateTime format: ISO string
  maintenanceEnd: string   // LocalDateTime format: ISO string
}

// ✅ Interface sesuai backend RoomMaintenanceResponseDTO
interface RoomMaintenanceResponse {
  roomId: string
  maintenanceStart: string // LocalDateTime format: ISO string
  maintenanceEnd: string   // LocalDateTime format: ISO string
}

export const useRoomStore = defineStore('room', () => {
  // State
  const loading = ref(false)
  const error = ref<string>('')
  const maintenanceRecords = ref<RoomMaintenanceResponse[]>([])

  // Base URL
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

  // Actions
  const setLoading = (value: boolean) => {
    loading.value = value
  }

  const setError = (message: string) => {
    error.value = message
  }

  const clearError = () => {
    error.value = ''
  }

  /**
   * POST /api/property/maintenance/add - Create room maintenance
   */
  const createRoomMaintenance = async (requestData: CreateRoomMaintenanceRequest): Promise<RoomMaintenanceResponse> => {
    try {
      setLoading(true)
      clearError()

      console.log('🔧 Creating room maintenance:', requestData)

      const url = `${API_BASE_URL}/api/property/maintenance/add`
      
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestData)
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

      const data: BaseResponseDTO<RoomMaintenanceResponse> = await response.json()
      console.log('📊 Created room maintenance:', data)

      if (!data.data) {
        throw new Error('Failed to create room maintenance')
      }

      // Add to local records
      maintenanceRecords.value.push(data.data)

      // ✅ Success toast with maintenance details
      const maintenanceStart = formatDateTime(data.data.maintenanceStart)
      const maintenanceEnd = formatDateTime(data.data.maintenanceEnd)
      
      toast.success('Room Maintenance Scheduled! 🔧', {
        description: `Room ${data.data.roomId} maintenance from ${maintenanceStart} to ${maintenanceEnd}`,
        duration: 6000 // Longer duration for important info
      })
      
      return data.data

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create room maintenance'
      setError(message)
      console.error('❌ Error creating room maintenance:', err)

      // ✅ Error toast with specific room info
      toast.error('Failed to Schedule Maintenance', {
        description: `Could not schedule maintenance for room ${requestData.roomId}: ${message}`
      })

      throw err
    } finally {
      setLoading(false)
    }
  }

  /**
   * Get maintenance records for a specific room
   */
  const getMaintenanceByRoomId = (roomId: string): RoomMaintenanceResponse[] => {
    const records = maintenanceRecords.value.filter(record => record.roomId === roomId)
    
    // ✅ Info toast if maintenance records found
    if (records.length > 0) {
      const activeMaintenances = records.filter(record => isMaintenanceActive(record))
      if (activeMaintenances.length > 0) {
        toast.info('Active Maintenance Found! ⚠️', {
          description: `Room ${roomId} has ${activeMaintenances.length} active maintenance schedule(s)`
        })
      }
    }
    
    return records
  }

  /**
   * Clear all maintenance records
   */
  const clearMaintenanceRecords = () => {
    const recordCount = maintenanceRecords.value.length
    maintenanceRecords.value = []
    
    // ✅ Info toast for clearing records
    if (recordCount > 0) {
      toast.info('Maintenance Records Cleared', {
        description: `Cleared ${recordCount} maintenance record(s) from memory`
      })
    }
  }

  /**
   * Format date for display
   */
  const formatDateTime = (dateTimeString: string): string => {
    try {
      const date = new Date(dateTimeString)
      return date.toLocaleString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      })
    } catch (error) {
      console.error('Error formatting date:', error)
      
      // ✅ Warning toast for date formatting error
      toast.warning('Date Format Error', {
        description: 'Could not format maintenance date properly'
      })
      
      return dateTimeString
    }
  }

  /**
   * Check if maintenance is currently active
   */
  const isMaintenanceActive = (maintenance: RoomMaintenanceResponse): boolean => {
    const now = new Date()
    const start = new Date(maintenance.maintenanceStart)
    const end = new Date(maintenance.maintenanceEnd)
    
    return now >= start && now <= end
  }

  /**
   * Get upcoming maintenances (starting in next 24 hours)
   */
  const getUpcomingMaintenances = (): RoomMaintenanceResponse[] => {
    const now = new Date()
    const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    
    const upcoming = maintenanceRecords.value.filter(record => {
      const start = new Date(record.maintenanceStart)
      return start > now && start <= next24Hours
    })
    
    // ✅ Warning toast for upcoming maintenances
    if (upcoming.length > 0) {
      toast.warning('Upcoming Maintenance Alert! 🚨', {
        description: `${upcoming.length} room maintenance(s) starting within 24 hours`,
        duration: 8000
      })
    }
    
    return upcoming
  }

  /**
   * Cancel maintenance (if backend supports it)
   */
  const cancelMaintenance = async (roomId: string, maintenanceStart: string): Promise<void> => {
    try {
      setLoading(true)
      clearError()

      // Remove from local records
      const originalLength = maintenanceRecords.value.length
      maintenanceRecords.value = maintenanceRecords.value.filter(
        record => !(record.roomId === roomId && record.maintenanceStart === maintenanceStart)
      )

      const removed = originalLength - maintenanceRecords.value.length

      if (removed > 0) {
        // ✅ Success toast for cancellation
        toast.success('Maintenance Cancelled! ✅', {
          description: `Cancelled maintenance for room ${roomId}`
        })
      } else {
        // ✅ Warning toast if no records found
        toast.warning('Maintenance Not Found', {
          description: `Could not find maintenance record for room ${roomId}`
        })
      }

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to cancel maintenance'
      setError(message)
      
      // ✅ Error toast
      toast.error('Failed to Cancel Maintenance', {
        description: message
      })
      
      throw err
    } finally {
      setLoading(false)
    }
  }

  return {
    // State
    loading,
    error,
    maintenanceRecords,
    
    // Actions
    createRoomMaintenance,
    getMaintenanceByRoomId,
    clearMaintenanceRecords,
    getUpcomingMaintenances,
    cancelMaintenance,
    
    // Utilities
    formatDateTime,
    isMaintenanceActive,
    
    // Setters
    setLoading,
    setError,
    clearError
  }
})

// Export types for use in components
export type { CreateRoomMaintenanceRequest, RoomMaintenanceResponse }