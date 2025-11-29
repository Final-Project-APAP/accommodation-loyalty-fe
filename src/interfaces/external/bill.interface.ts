export interface CreateBillRequest {
    customerId: string
    serviceName: string
    serviceReferenceId: string
    amount: number
    description: string
}

export interface UpdateBillRequest {
    customerId?: string 
    serviceName: string
    serviceReferenceId: string
    amount: number
    description: string
}

// ✅ ADD: Response interface untuk BillResponseDTO
export interface BillResponseDTO {
    id: string  // ✅ Bill ID
    customerId: string
    serviceName: string
    serviceReferenceId: string  // Booking ID
    description: string
    amount: number
    status: string  // 'PENDING', 'PAID', etc
    createdAt: string
    updatedAt: string
    paymentTimestamp?: string
    couponCode?: string
    discount?: number
    finalAmount?: number
}

// ✅ ADD: Generic API Response wrapper
export interface ApiResponse<T> {
    status: number
    message: string
    data?: T
}