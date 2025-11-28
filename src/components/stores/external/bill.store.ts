import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CreateBillRequest } from '@/components/interfaces/external/bill.interface'

// ✅ Get API Key from env
const API_KEY = import.meta.env.VITE_API_KEY_BE_BILL || ''
const API_BILL_URL = import.meta.env.VITE_API_BILL_URL || 'http://localhost:8082/api'

export const useBillStore = defineStore('bill', () => {
  // State
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const billResponse = ref<any>(null)
  const billId = ref<string | null>(null)

  // Computed
  const hasError = computed(() => !!error.value)
  const isSuccess = computed(() => !!billId.value)

  // ✅ Create Bill Method
  const createBill = async (billData: CreateBillRequest): Promise<{ billId: string; status: string }> => {
    isLoading.value = true
    error.value = null
    billId.value = null
    billResponse.value = null

    try {
      // ✅ Construct URL
      const url_bill = `${API_BILL_URL}/bill/create`
      console.log('📡 API BILL URL:', url_bill)

      // ✅ Prepare headers with auth + API key
      const headers_bill: HeadersInit = {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY || '',
      }

      console.log('🔑 Headers:', {
        'Content-Type': 'application/json',
        'x-api-key': API_KEY,
      })

      console.log('📤 Creating bill with data:', {
        customerId: billData.customerId,
        serviceName: billData.serviceName,
        serviceReferenceId: billData.serviceReferenceId,
        amount: billData.amount,
        description: billData.description
      })

      // ✅ Make API call
      const response = await fetch(url_bill, {
        method: 'POST',
        headers: headers_bill,
        body: JSON.stringify(billData)
      })

      console.log('📥 Bill response status:', response.status)
      console.log('📥 Bill response headers:', Object.fromEntries(response.headers.entries()))

      // ✅ Parse response
      const responseData = await response.json()
      console.log('📥 Bill response data:', responseData)

      if (!response.ok) {
        const errorMsg = responseData?.message || responseData?.error || `Failed to create bill (Status: ${response.status})`
        throw new Error(errorMsg)
      }

      // ✅ Extract bill ID from response
      const createdBillId = responseData?.data?.id || responseData?.id || responseData?.id

      // ✅ Store response
      billId.value = createdBillId
      billResponse.value = responseData
      
      console.log('✅ Bill created successfully!')
      console.log('🆔 Bill ID:', billId.value)
      console.log('📋 Full response:', billResponse.value)

      return {
        billId: createdBillId,
        status: responseData?.data?.status || responseData?.status || 'PENDING'
      }

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create bill'
      error.value = errorMsg
      console.error('❌ Error creating bill:', err)
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // ✅ Reset store
  const reset = () => {
    isLoading.value = false
    error.value = null
    billResponse.value = null
    billId.value = null
  }

  // ✅ Clear error
  const clearError = () => {
    error.value = null
  }

  return {
    // State
    isLoading,
    error,
    billResponse,
    billId,

    // Computed
    hasError,
    isSuccess,

    // Methods
    createBill,
    reset,
    clearError
  }
})