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
  status: number; // ✅ Changed from 'status' to 'bookingStatus'
}

export interface AccommodationBookingDetailResponse {
  bookingId: string;
  propertyName: string;
  roomName: string;
  checkInDate: string; // LocalDateTime format
  checkOutDate: string; // LocalDateTime format
  totalPrice: number;
  bookingStatus: number; // ✅ Changed from 'status' to 'bookingStatus'
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  breakfast: boolean;
  refund: number;
  extraPay: number;
  capacity: number;
  totalDays: number;
  createdAt: string; // ✅ Changed from 'createdDate' to 'createdAt'
  updatedAt: string; // LocalDateTime format
}

export interface CreateAccommodationBookingDetail {
  bookingId: string;
  propertyName: string;
  roomName: string;
  checkInDate: string; // LocalDateTime format
  checkOutDate: string; // LocalDateTime format
  totalPrice: number;
  bookingStatus: number; // ✅ Changed from 'status' to 'bookingStatus'
}

export interface PropertyOption {
  propertyId: string;
  name: string;
}

export interface RoomTypeOption {
  roomTypeId: string;
  roomTypeName: string;
  price: number;
  capacity: number;
}

export interface RoomOption {
  roomId: string;
  roomName: string;
  availabilityStatus: number;
}