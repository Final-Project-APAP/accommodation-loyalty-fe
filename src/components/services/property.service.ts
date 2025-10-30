import axios from 'axios'
import type { AxiosResponse } from 'axios'
import type { 
  CreatePropertyRequest, 
  UpdatePropertyRequest, 
  PropertyResponse, 
  PropertyDetailResponse,
  PropertyDetailUpdateResponse
} from '@/components/interfaces/property.interface'
import type { BaseResponseDTO } from '@/components/interfaces/common.response.interface'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export class PropertyService {
  private readonly baseURL: string

  constructor() {
    this.baseURL = `${API_BASE_URL}/api/property`
  }

  // ==================== READ OPERATIONS ====================

  /**
   * GET /api/property - Get all properties
   */
  async getAllProperties(): Promise<PropertyResponse[]> {
    try {
      const response: AxiosResponse<BaseResponseDTO<PropertyResponse[]>> = await axios.get(
        `${this.baseURL}`
      )
      return response.data.data || []
    } catch (error) {
      console.error('Error fetching all properties:', error)
      throw new Error('Failed to fetch properties')
    }
  }

  /**
   * Get total property count
   */
  async getTotalPropertyCount(): Promise<number> {
    try {
      const properties = await this.getAllProperties()
      return properties.length
    } catch (error) {
      console.error('Error getting property count:', error)
      return 0
    }
  }

  /**
   * GET /api/property/{id} - Get property by ID
   */
  async getPropertyById(id: string): Promise<PropertyDetailResponse> {
    try {
      const response: AxiosResponse<BaseResponseDTO<PropertyDetailResponse>> = await axios.get(
        `${this.baseURL}/${id}`
      )
      
      if (!response.data.data) {
        throw new Error('Property not found')
      }
      
      return response.data.data
    } catch (error) {
      console.error(`Error fetching property ${id}:`, error)
      throw new Error('Failed to fetch property details')
    }
  }

  /**
   * GET /api/property/update/{id} - Get property detail for update form
   */
  async getPropertyDetailForUpdate(propertyId: string): Promise<PropertyDetailUpdateResponse> {
    try {
      const response: AxiosResponse<BaseResponseDTO<PropertyDetailUpdateResponse>> = await axios.get(
        `${this.baseURL}/update/${propertyId}`
      )
      
      if (!response.data.data) {
        throw new Error('Property not found')
      }
      
      return response.data.data
    } catch (error) {
      console.error(`Error fetching property detail for update ${propertyId}:`, error)
      throw new Error('Failed to fetch property update details')
    }
  }

  /**
   * Filter properties by type
   */
  async getPropertiesByType(type: number): Promise<PropertyResponse[]> {
    try {
      const response: AxiosResponse<BaseResponseDTO<PropertyResponse[]>> = await axios.get(
        `${this.baseURL}`,
        { params: { type } }
      )
      return response.data.data || []
    } catch (error) {
      console.error(`Error fetching properties by type ${type}:`, error)
      throw new Error('Failed to fetch properties by type')
    }
  }

  /**
   * Filter properties by active status
   */
  async getPropertiesByStatus(activeStatus: number): Promise<PropertyResponse[]> {
    try {
      const response: AxiosResponse<BaseResponseDTO<PropertyResponse[]>> = await axios.get(
        `${this.baseURL}`,
        { params: { activeStatus } }
      )
      return response.data.data || []
    } catch (error) {
      console.error(`Error fetching properties by status ${activeStatus}:`, error)
      throw new Error('Failed to fetch properties by status')
    }
  }

  /**
   * Filter properties by type and status
   */
  async getPropertiesByTypeAndStatus(type: number, activeStatus: number): Promise<PropertyResponse[]> {
    try {
      const response: AxiosResponse<BaseResponseDTO<PropertyResponse[]>> = await axios.get(
        `${this.baseURL}`,
        { params: { type, activeStatus } }
      )
      return response.data.data || []
    } catch (error) {
      console.error(`Error fetching properties by type ${type} and status ${activeStatus}:`, error)
      throw new Error('Failed to fetch properties by type and status')
    }
  }

  /**
   * Search properties by name/address
   */
  async searchProperties(search: string): Promise<PropertyResponse[]> {
    try {
      const response: AxiosResponse<BaseResponseDTO<PropertyResponse[]>> = await axios.get(
        `${this.baseURL}`,
        { params: { search } }
      )
      return response.data.data || []
    } catch (error) {
      console.error(`Error searching properties with query ${search}:`, error)
      throw new Error('Failed to search properties')
    }
  }

  /**
   * Get property with available rooms by date range
   */
  async getPropertyByIdAndDate(
    id: string, 
    checkIn?: string, 
    checkOut?: string
  ): Promise<PropertyDetailResponse> {
    try {
      const params: any = {}
      if (checkIn) params.checkIn = checkIn
      if (checkOut) params.checkOut = checkOut

      const response: AxiosResponse<BaseResponseDTO<PropertyDetailResponse>> = await axios.get(
        `${this.baseURL}/${id}`,
        { params }
      )
      
      if (!response.data.data) {
        throw new Error('Property not found or no available rooms')
      }
      
      return response.data.data
    } catch (error) {
      console.error(`Error fetching property ${id} with dates:`, error)
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        throw new Error(error.response.data.message)
      }
      throw new Error('Failed to fetch property with available rooms')
    }
  }

  // ==================== CREATE OPERATIONS ====================

  /**
   * POST /api/property/create - Create new property with room types
   */
  async createProperty(propertyData: CreatePropertyRequest): Promise<PropertyResponse> {
    try {
      const response: AxiosResponse<BaseResponseDTO<PropertyResponse>> = await axios.post(
        `${this.baseURL}/create`,
        propertyData
      )
      
      if (!response.data.data) {
        throw new Error('Failed to create property')
      }
      
      return response.data.data
    } catch (error) {
      console.error('Error creating property:', error)
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        throw new Error(error.response.data.message)
      }
      throw new Error('Failed to create property')
    }
  }

  // ==================== UPDATE OPERATIONS ====================

  /**
   * PUT /api/property/update - Update existing property
   */
  async updateProperty(propertyData: UpdatePropertyRequest): Promise<PropertyResponse> {
    try {
      const response: AxiosResponse<BaseResponseDTO<PropertyResponse>> = await axios.put(
        `${this.baseURL}/update`,
        propertyData
      )
      
      if (!response.data.data) {
        throw new Error('Failed to update property')
      }
      
      return response.data.data
    } catch (error) {
      console.error('Error updating property:', error)
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        throw new Error(error.response.data.message)
      }
      throw new Error('Failed to update property')
    }
  }

  /**
   * POST /api/property/updateroom - Add room types to existing property
   */
  async addRoomTypesToProperty(propertyId: string, roomTypeIds: string[]): Promise<any> {
    try {
      const response: AxiosResponse<BaseResponseDTO<any>> = await axios.post(
        `${this.baseURL}/updateroom`,
        { propertyId, roomTypeIds }
      )
      
      return response.data.data
    } catch (error) {
      console.error('Error adding room types to property:', error)
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        throw new Error(error.response.data.message)
      }
      throw new Error('Failed to add room types to property')
    }
  }

  /**
   * GET /api/property/updateroom/{propertyId} - Get data for room type update form
   */
  async getRoomTypeUpdateData(propertyId: string): Promise<any> {
    try {
      const response: AxiosResponse<BaseResponseDTO<any>> = await axios.get(
        `${this.baseURL}/updateroom/${propertyId}`
      )
      
      return response.data.data
    } catch (error) {
      console.error(`Error fetching room type update data for property ${propertyId}:`, error)
      throw new Error('Failed to fetch room type update data')
    }
  }

  // ==================== DELETE OPERATIONS ====================

  /**
   * DELETE /api/property/delete/{id} - Delete property by ID
   */
  async deleteProperty(id: string): Promise<PropertyResponse> {
    try {
      const response: AxiosResponse<BaseResponseDTO<PropertyResponse>> = await axios.delete(
        `${this.baseURL}/delete/${id}`
      )
      
      if (!response.data.data) {
        throw new Error('Failed to delete property')
      }
      
      return response.data.data
    } catch (error) {
      console.error(`Error deleting property ${id}:`, error)
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        throw new Error(error.response.data.message)
      }
      throw new Error('Failed to delete property')
    }
  }

  // ==================== MAINTENANCE OPERATIONS ====================

  /**
   * POST /api/property/maintenance/add - Add room maintenance
   */
  async addRoomMaintenance(maintenanceData: {
    roomId: string
    maintenanceDate: string
    description: string
    cost: number
  }): Promise<any> {
    try {
      const response: AxiosResponse<BaseResponseDTO<any>> = await axios.post(
        `${this.baseURL}/maintenance/add`,
        maintenanceData
      )
      
      return response.data.data
    } catch (error) {
      console.error('Error adding room maintenance:', error)
      if (axios.isAxiosError(error) && error.response?.data?.message) {
        throw new Error(error.response.data.message)
      }
      throw new Error('Failed to add room maintenance')
    }
  }

  // ==================== UTILITY METHODS ====================

  /**
   * Get type name from type number
   */
  getTypeDisplayName(type: number): string {
    switch (type) {
      case 1: return 'Hotel'
      case 2: return 'Villa'
      case 3: return 'Apartment'
      default: return 'Other'
    }
  }

  /**
   * Get status name from status number
   */
  getStatusDisplayName(activeStatus: number): string {
    switch (activeStatus) {
      case 0: return 'Inactive'
      case 1: return 'Active'
      default: return 'Unknown'
    }
  }

  /**
   * Format date for API calls (YYYY-MM-DD)
   */
  formatDateForAPI(date: Date): string {
    return date.toISOString().split('T')[0]
  }

  /**
   * Validate date range
   */
  validateDateRange(checkIn: string, checkOut: string): { isValid: boolean; error?: string } {
    const checkInDate = new Date(checkIn)
    const checkOutDate = new Date(checkOut)
    const today = new Date()
    
    if (checkInDate >= checkOutDate) {
      return { isValid: false, error: 'Check-in date must be before check-out date' }
    }
    
    if (checkInDate < today) {
      return { isValid: false, error: 'Check-in date must be in the future' }
    }
    
    return { isValid: true }
  }

  /**
   * Check if property has active bookings
   */
  async hasActiveBookings(propertyId: string): Promise<boolean> {
    try {
      // This would need to be implemented in backend or use booking service
      // For now, return false as a placeholder
      return false
    } catch (error) {
      console.error('Error checking active bookings:', error)
      return false
    }
  }
}

// Export default instance
export const propertyService = new PropertyService()
export default propertyService