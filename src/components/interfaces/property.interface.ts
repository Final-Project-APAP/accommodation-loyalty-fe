// Request DTOs
export interface CreatePropertyRequest {
  name: string;
  description: string;
  address: string;
  category: string;
  star: number;
  phoneNumber: string;
  // room types will be handled separately
}

export interface UpdatePropertyRequest {
  propertyId: string;
  name: string;
  description: string;
  address: string;
  category: string;
  star: number;
  phoneNumber: string;
}

// ✅ Response DTOs sesuai backend
export interface PropertyResponse {
  propertyId: string;
  name: string;
  type: number; // 1: Hotel, 2: Villa, 3: Apartment
  activeStatus: number; // 0: Inactive, 1: Active
  totalRoom: number;
}

export interface PropertyDetailResponse {
  propertyId: string;
  name: string;
  description: string;
  address: string;
  category: string;
  star: number;
  phoneNumber: string;
  income: number;
  type: number;
  activeStatus: number;
  totalRoom: number;
  createdDate: string;
  updatedAt: string;
  roomTypes: RoomTypeForProperty[];
}

export interface PropertyDetailUpdateResponse {
  propertyId: string;
  name: string;
  description: string;
  address: string;
  category: string;
  star: number;
  phoneNumber: string;
  income: number;
  createdDate: string;
  updatedAt: string;
}

// Interface lokal untuk room types
interface RoomTypeForProperty {
  roomTypeId: string;
  roomTypeName: string;
  description: string;
  price: number;
  capacity: number;
  availableRooms?: number;
  createdDate: string;
  updatedAt: string;
}

export interface PropertyDetailForRoomType {
  propertyId: string;
  name: string;
  category: string;
  star: number;
}