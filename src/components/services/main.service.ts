import type { BaseResponseDTO } from '@/components/interfaces/common.response.interface'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export interface DashboardStats {
  totalBookings: number
  totalProperties: number
}

export class MainService {
  private readonly baseURL: string

  constructor() {
    this.baseURL = `${API_BASE_URL}/api`
  }

  async getDashboardStats(): Promise<DashboardStats> {
    try {
      const response = await fetch(`${this.baseURL}`)

      // 
      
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