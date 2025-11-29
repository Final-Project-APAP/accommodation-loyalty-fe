// Request DTOs
export interface CreateAccommodationBookingRequest {
  propertyId: string;
  roomTypeId: string;
  roomId: string;
  roomName: string;
  checkIn: string; // LocalDate format: "yyyy-MM-dd"
  checkOut: string; // LocalDate format: "yyyy-MM-dd"
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  breakfast: boolean;
  capacity: number;
}

export interface UpdateAccommodationBookingRequest {
  bookingId: string;
  propertyId: string;
  roomTypeId: string;
  roomId: string;
  roomName: string;
  checkIn: string; // LocalDate format: "yyyy-MM-dd"
  checkOut: string; // LocalDate format: "yyyy-MM-dd"
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  breakfast: boolean;
  capacity: number;
}

export interface PaymentStatusAccommodationBookingRequest {
  bookingAccommmodationId: string;
}

// Response DTOs
export interface AccommodationBookingResponse {
  bookingId: string;
  propertyName: string;
  roomName: string;
  checkInDate: string; // LocalDateTime format
  checkOutDate: string; // LocalDateTime format
  totalPrice: number;
  status: number;
}

export interface AccommodationBookingDetailResponse {
  bookingId: string;
  propertyName: string;
  roomName: string;
  checkInDate: string; // LocalDateTime format
  checkOutDate: string; // LocalDateTime format
  totalPrice: number;
  bookingStatus: number;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  breakfast: boolean;
  refund: number;
  extraPay: number;
  capacity: number;
  totalDays: number;
  createdAt: string;
  updatedAt: string; // LocalDateTime format
  billId?: string
}

export interface CreateAccommodationBookingDetail {
  roomId: string;
  propertyId: string;
  roomTypeId: string;
  roomName: string;
  roomTypeCapacity?: number; // ✅ Add optional capacity field
}

export interface PropertyOption {
  propertyId: string;
  propertyName: string;
  type: number;        
  address: string;     
}

export interface RoomTypeOption {
  roomTypeId: string;
  name: string;
  price: number;       
  capacity: number;
  facility: string;    
  floor: number;     
}

export interface RoomOption {
  roomId: string;
  name: string;
  availabilityStatus: number;  
  roomTypeName: string;        
  price: number;               
}

// ✅ Add Update Mode Data Interface
export interface UpdateAccommodationBookingDetail {
  bookingId: string;
  propertyId: string;
  roomTypeId: string;
  roomId: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  breakfast: boolean;
  capacity: number;
  roomTypeCapacity?: number;
}