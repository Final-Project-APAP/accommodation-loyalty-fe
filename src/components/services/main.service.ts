import type { BaseResponseDTO } from '@/interfaces/common.response.interface'
import { getAuthHeaders } from '@/utils/auth.ts'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api'

export interface DashboardStats {
  totalBookings: number
  totalProperties: number
}

export class MainService {
  private readonly baseURL: string

  constructor() {
    this.baseURL = `${API_BASE_URL}`
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const headers = getAuthHeaders() // ✅ ADD: Get auth headers
    try {
      const response = await fetch(`${this.baseURL}`, {
        method: 'GET', 
        headers: headers
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data: BaseResponseDTO<number[]> = await response.json()
      
      if (!data.data || data.data.length < 2) {
        throw new Error('Invalid data format')
      }
      
      return {
        totalBookings: data.data[0], // Array index 0 untuk total booking
        totalProperties: data.data[1] // Array index 1 untuk total property
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      throw new Error('Failed to fetch dashboard statistics')
    }
  }
}

export const mainService = new MainService()
export default mainService