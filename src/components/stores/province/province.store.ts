import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

export interface ProvinceData {
  code: string
  name: string
}

export interface ProvinceResponse {
  status: number
  message: string
  data: ProvinceData[]
}

// Province mapping untuk form (tetap sama)
const PROVINCE_CODE_TO_INTEGER_MAP: Record<string, number> = {
  '11': 1, '12': 2, '13': 3, '14': 4, '15': 5, '16': 6, '17': 7, '18': 8,
  '19': 9, '21': 10, '31': 11, '32': 12, '33': 13, '34': 14, '35': 15, '36': 16,
  '51': 17, '52': 18, '53': 19, '61': 20, '62': 21, '63': 22, '64': 23, '65': 24,
  '71': 25, '72': 26, '73': 27, '74': 28, '75': 29, '76': 30, '81': 31, '82': 32,
  '91': 33, '92': 34
}

const INTEGER_TO_PROVINCE_CODE_MAP: Record<number, string> = Object.fromEntries(
  Object.entries(PROVINCE_CODE_TO_INTEGER_MAP).map(([code, int]) => [int, code])
)

export const useProvinceStore = defineStore('province', () => {
  // State
  const provinces = ref<ProvinceData[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Computed
  const sortedProvinces = computed(() => 
    provinces.value.slice().sort((a, b) => a.name.localeCompare(b.name))
  )

  const getProvinceByCode = computed(() => (code: string) => 
    provinces.value.find(p => p.code === code)
  )

  const getProvinceByInteger = computed(() => (provinceInt: number) => {
    const code = INTEGER_TO_PROVINCE_CODE_MAP[provinceInt]
    if (!code) return null
    return provinces.value.find(p => p.code === code)
  })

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

  /**
   * ✅ Fetch provinces from backend property API
   */
  const fetchProvinces = async () => {
    try {
      setLoading(true)
      clearError()

      console.log('🚀 Fetching provinces from backend:', `${API_BASE_URL}/api/property/provinces`)

      const response = await fetch(`${API_BASE_URL}/api/property/provinces`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json'
        }
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data: ProvinceResponse = await response.json()
      console.log('📊 Provinces data from backend:', data)

      if (data.data && Array.isArray(data.data)) {
        provinces.value = data.data
        console.log(`✅ Loaded ${provinces.value.length} provinces from backend`)
        return data.data
      } else {
        throw new Error('Invalid province data received from backend')
      }

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch provinces'
      setError(message)
      console.error('❌ Error fetching provinces:', err)
      throw err
    } finally {
      setLoading(false)
    }
  }

  /**
   * Convert province code to integer for backend
   */
  const getProvinceIntegerByCode = (code: string): number | null => {
    return PROVINCE_CODE_TO_INTEGER_MAP[code] || null
  }

  /**
   * Get province name by integer (from backend property data)
   */
  const getProvinceNameByInteger = (provinceInt: number): string => {
    const province = getProvinceByInteger.value(provinceInt)
    return province?.name || `Province ${provinceInt}`
  }

  /**
   * Get province name by code
   */
  const getProvinceNameByCode = (code: string): string => {
    const province = getProvinceByCode.value(code)
    return province?.name || `Province ${code}`
  }

  return {
    // State
    provinces,
    loading,
    error,

    // Computed
    sortedProvinces,
    getProvinceByCode,
    getProvinceByInteger,

    // Actions
    clearError,
    fetchProvinces,
    getProvinceNameByCode,
    getProvinceNameByInteger,
    getProvinceIntegerByCode
  }
})