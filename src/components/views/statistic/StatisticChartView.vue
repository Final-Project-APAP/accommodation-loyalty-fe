<template>
  <div class="min-h-screen bg-gray-50">
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-gray-900">Statistics</h1>
        <p class="mt-2 text-gray-600">View property income statistics and analytics</p>
      </div>

      <!-- Chart Section -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
        <!-- Chart Header -->
        <div class="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8">
          <div>
            <h2 class="text-2xl font-bold text-blue-600 mb-2">Property Income Statistic</h2>
          </div>

          <!-- Filter Controls -->
          <div class="flex flex-col sm:flex-row gap-4 mt-4 lg:mt-0">
            <!-- Month Selector -->
            <div class="flex flex-col">
              <label for="month-select" class="text-sm font-medium text-gray-700 mb-1">Month</label>
              <select
                id="month-select"
                v-model="selectedMonth"
                :disabled="loading"
                class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[120px]"
              >
                <option v-for="month in monthOptions" :key="month.value" :value="month.value">
                  {{ month.label }}
                </option>
              </select>
            </div>

            <!-- Year Selector -->
            <div class="flex flex-col">
              <label for="year-select" class="text-sm font-medium text-gray-700 mb-1">Year</label>
              <select
                id="year-select"
                v-model="selectedYear"
                :disabled="loading"
                class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-[100px]"
              >
                <option v-for="year in yearOptions" :key="year.value" :value="year.value">
                  {{ year.label }}
                </option>
              </select>
            </div>

            <!-- Show Statistic Button -->
            <div class="flex flex-col justify-end">
              <button
                @click="loadStatistic"
                :disabled="loading"
                class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <svg v-if="loading" class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 714 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                </svg>
                {{ loading ? 'Loading...' : 'Show Statistic' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="flex justify-center items-center py-20">
          <div class="text-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p class="text-lg text-gray-600">Loading statistics...</p>
          </div>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-lg p-6">
          <div class="flex items-center">
            <svg class="h-6 w-6 text-red-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <div>
              <h3 class="text-lg font-medium text-red-800">Error Loading Statistics</h3>
              <p class="text-red-700 mt-1">{{ error }}</p>
            </div>
          </div>
          <button 
            @click="loadStatistic"
            class="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>

        <!-- Initial State -->
        <div v-else-if="!hasLoadedOnce" class="text-center py-20">
          <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
          </svg>
          <h3 class="text-lg font-medium text-gray-900 mb-2">Ready to Show Statistics</h3>
          <p class="text-gray-600">
            Select month and year, then click "Show Statistic" to view the chart
          </p>
        </div>

        <!-- Empty State -->
        <div v-else-if="!statisticData.length" class="text-center py-20">
          <svg class="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
          </svg>
          <h3 class="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
          <p class="text-gray-600 mb-4">
            No statistics found for {{ monthOptions.find(m => m.value === selectedMonth)?.label }} {{ selectedYear }}
          </p>
        </div>

        <!-- ✅ Chart Display -->
        <div v-else-if="statisticData.length > 0" class="relative">
          <!-- ✅ Enhanced Chart Container -->
          <div class="relative bg-white border border-gray-200 rounded-lg p-4">
            <div style="position: relative; height: 500px; width: 100%;">
              <canvas 
                ref="chartCanvas" 
                style="position: absolute; top: 0; left: 0; width: 100%; height: 100%;"
              ></canvas>
            </div>
          </div>

          <!-- Chart Summary -->
          <div class="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <!-- Total Income -->
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div class="flex items-center">
                <div class="p-3 bg-blue-100 rounded-full">
                  <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"></path>
                  </svg>
                </div>
                <div class="ml-4">
                  <p class="text-sm font-medium text-blue-600">Total Income</p>
                  <p class="text-2xl font-bold text-blue-900">{{ statisticStore.formatCurrency(totalIncome) }}</p>
                </div>
              </div>
            </div>

            <!-- Properties Count -->
            <div class="bg-green-50 border border-green-200 rounded-lg p-6">
              <div class="flex items-center">
                <div class="p-3 bg-green-100 rounded-full">
                  <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H9m0 0H5m0 0h2M7 7h10M7 11h10M7 15h10"></path>
                  </svg>
                </div>
                <div class="ml-4">
                  <p class="text-sm font-medium text-green-600">Properties</p>
                  <p class="text-2xl font-bold text-green-900">{{ statisticData.length }}</p>
                </div>
              </div>
            </div>

            <!-- Average Income -->
            <div class="bg-purple-50 border border-purple-200 rounded-lg p-6">
              <div class="flex items-center">
                <div class="p-3 bg-purple-100 rounded-full">
                  <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                  </svg>
                </div>
                <div class="ml-4">
                  <p class="text-sm font-medium text-purple-600">Average Income</p>
                  <p class="text-2xl font-bold text-purple-900">
                    {{ statisticStore.formatCurrency(statisticData.length > 0 ? totalIncome / statisticData.length : 0) }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue'
import { useStatisticStore } from '@/components/stores/statistic/statistic.store'
import { Chart, registerables } from 'chart.js'

// Register Chart.js components
Chart.register(...registerables)

// Store
const statisticStore = useStatisticStore()

// Refs
const chartCanvas = ref<HTMLCanvasElement | null>(null)
const chartInstance = ref<Chart | null>(null)

// State
const selectedMonth = ref(new Date().getMonth() + 1)
const selectedYear = ref(new Date().getFullYear())
const hasLoadedOnce = ref(false)

// Computed properties
const loading = computed(() => statisticStore.loading)
const error = computed(() => statisticStore.error)
const statisticData = computed(() => statisticStore.statisticData)
const chartData = computed(() => statisticStore.chartData)
const totalIncome = computed(() => statisticStore.totalIncome)
const highestIncomeProperty = computed(() => statisticStore.highestIncomeProperty)
const monthOptions = computed(() => statisticStore.monthOptions)
const yearOptions = computed(() => statisticStore.yearOptions)

// ✅ Simplified chart creation with manual data
const createChart = async () => {
  console.log('🎨 Creating chart - START')
  
  if (!chartCanvas.value) {
    console.error('❌ No canvas element')
    return
  }

  if (!statisticData.value.length) {
    console.error('❌ No statistic data')
    return
  }

  // Destroy existing chart
  if (chartInstance.value) {
    chartInstance.value.destroy()
    chartInstance.value = null
  }

  await nextTick()
  await new Promise(resolve => setTimeout(resolve, 100))

  const ctx = chartCanvas.value.getContext('2d')
  if (!ctx) {
    console.error('❌ No canvas context')
    return
  }

  // ✅ Manual data preparation - bypass store chartData
  const labels = statisticData.value.map(item => item.propertyName)
  const data = statisticData.value.map(item => item.income)

  console.log('🎯 Manual chart data:', { labels, data })

  try {
    chartInstance.value = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: 'Property Income',
          data: data,
          backgroundColor: [
            'rgba(59, 130, 246, 0.8)',   // Blue
            'rgba(16, 185, 129, 0.8)',   // Green
            'rgba(245, 101, 101, 0.8)',  // Red
            'rgba(251, 191, 36, 0.8)',   // Yellow
            'rgba(139, 92, 246, 0.8)',   // Purple
          ],
          borderColor: [
            'rgba(59, 130, 246, 1)',
            'rgba(16, 185, 129, 1)',
            'rgba(245, 101, 101, 1)',
            'rgba(251, 191, 36, 1)',
            'rgba(139, 92, 246, 1)',
          ],
          borderWidth: 2,
          borderRadius: 4,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          intersect: false,
          mode: 'index'
        },
        plugins: {
          legend: {
            display: true,
            position: 'top'
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            titleColor: 'white',
            bodyColor: 'white',
            callbacks: {
              label: function(context: any) {
                const value = context.parsed.y || 0
                return `Income: ${statisticStore.formatCurrency(value)}`
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              display: false
            }
          },
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(0, 0, 0, 0.1)'
            },
            ticks: {
              callback: function(value: any) {
                const numValue = Number(value)
                if (numValue >= 1000000) {
                  return `Rp ${(numValue / 1000000).toFixed(1)}M`
                } else if (numValue >= 1000) {
                  return `Rp ${(numValue / 1000).toFixed(0)}K`
                }
                return `Rp ${numValue.toLocaleString()}`
              }
            }
          }
        },
        animation: {
          duration: 1500,
          easing: 'easeInOutQuart'
        }
      }
    })

    console.log('✅ Chart created successfully with manual data!')
    console.log('📊 Chart instance:', chartInstance.value)

  } catch (error) {
    console.error('❌ Chart creation error:', error)
  }
}

const loadStatistic = async () => {
  try {
    console.log('📊 Loading statistic...')
    
    hasLoadedOnce.value = true
    await statisticStore.fetchStatistic(selectedMonth.value, selectedYear.value)
    
    console.log('📦 Data loaded:', {
      count: statisticData.value.length,
      data: statisticData.value
    })
    
    if (statisticData.value.length > 0) {
      console.log('🎨 Creating chart...')
      await createChart()
    }
    
  } catch (error) {
    console.error('❌ Load error:', error)
  }
}

// ✅ Watch statisticData directly (not chartData)
watch(statisticData, async (newData) => {
  console.log('👀 Statistic data changed:', newData.length)
  
  if (hasLoadedOnce.value && newData.length > 0) {
    console.log('🔄 Re-creating chart...')
    await createChart()
  }
}, { deep: true })

onMounted(() => {
  console.log('🎯 Component mounted')
})

onUnmounted(() => {
  if (chartInstance.value) {
    chartInstance.value.destroy()
  }
})
</script>

<style scoped>
canvas {
  display: block !important;
}
</style>