import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { StatisticResponse, StatisticRequest, ChartData } from '@/components/interfaces/statistic.interface'
import { toast } from 'vue-sonner'

export const useStatisticStore = defineStore('statistic', () => {
  // State
  const loading = ref(false)
  const error = ref<string | null>(null)
  const statisticData = ref<StatisticResponse[]>([])
  const currentRequest = ref<StatisticRequest>({
    month: new Date().getMonth() + 1, // Current month (1-12)
    year: new Date().getFullYear()    // Current year
  })

  // Computed
  const chartData = computed<ChartData>(() => {
    if (!statisticData.value.length) {
      return {
        labels: [],
        datasets: []
      }
    }

    return {
      labels: statisticData.value.map(item => item.propertyName),
      datasets: [
        {
          label: `Most Property Income (${currentRequest.value.month}/${currentRequest.value.year})`,
          data: statisticData.value.map(item => item.income),
          backgroundColor: 'rgba(59, 130, 246, 0.8)', // Blue color
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 1
        }
      ]
    }
  })

  const totalIncome = computed(() => {
    return statisticData.value.reduce((total, item) => total + item.income, 0)
  })

  const highestIncomeProperty = computed(() => {
    if (!statisticData.value.length) return null
    
    return statisticData.value.reduce((highest, current) => 
      current.income > highest.income ? current : highest
    )
  })

  const monthOptions = computed(() => [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ])

  const yearOptions = computed(() => {
    const currentYear = new Date().getFullYear()
    const years = []
    
    // Generate last 5 years and next 2 years
    for (let i = currentYear - 5; i <= currentYear + 2; i++) {
      years.push({ value: i, label: i.toString() })
    }
    
    return years
  })

  // Actions
  const fetchStatistic = async (month: number, year: number): Promise<StatisticResponse[]> => {
    try {
      loading.value = true
      error.value = null

      console.log('🔄 Fetching statistic data:', { month, year })

      const apiUrl = `${import.meta.env.VITE_API_URL || 'http://localhost:8080/api'}/bookings/chart?month=${month}&year=${year}`
      console.log('📡 API URL:', apiUrl)

      const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('📦 Statistic API response:', data)

      if (data.status === 200 && Array.isArray(data.data)) {
        statisticData.value = data.data
        currentRequest.value = { month, year }
        
        console.log('✅ Statistic data loaded successfully:', statisticData.value.length, 'properties')
        
        toast.success('Statistics Loaded! 📊', {
          description: `Found data for ${statisticData.value.length} properties in ${monthOptions.value.find(m => m.value === month)?.label} ${year}`
        })
        
        return data.data
      } else {
        console.error('❌ Invalid response format:', data)
        throw new Error('Invalid response format - expected { status: 200, data: [...] }')
      }

    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch statistics'
      error.value = message
      console.error('❌ Error fetching statistics:', err)
      
      toast.error('Failed to Load Statistics', {
        description: message
      })
      
      throw err
    } finally {
      loading.value = false
    }
  }

  const refreshStatistic = async () => {
    await fetchStatistic(currentRequest.value.month, currentRequest.value.year)
  }

  const clearStatistic = () => {
    statisticData.value = []
    error.value = null
  }

  // Format currency helper
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  return {
    // State
    loading,
    error,
    statisticData,
    currentRequest,
    
    // Computed
    chartData,
    totalIncome,
    highestIncomeProperty,
    monthOptions,
    yearOptions,
    
    // Actions
    fetchStatistic,
    refreshStatistic,
    clearStatistic,
    formatCurrency
  }
})