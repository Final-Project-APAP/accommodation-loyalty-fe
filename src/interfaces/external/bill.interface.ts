export interface CreateBillRequest{
    customerId: string
    serviceName: string
    serviceReferenceId: string
    amount: number
    description: string
}