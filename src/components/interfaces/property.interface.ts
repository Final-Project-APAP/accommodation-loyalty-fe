// Request DTOs
export interface CreatePropertyRequest {
  name: string;
  description: string;
  address: string;
  category: string;
  star: number;
  phoneNumber: string;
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
  propertyName: string; // ✅ Backend uses propertyName, not name
  address: string;
  description: string;
  totalRoom: number;
  type: number;
  ownerName: string;
  ownerId: string;
  createdAt: string; // ✅ Backend uses createdAt, not createdDate
  updatedAt: string;
  income: number;
  roomTypes: RoomTypeWithRoomsForProperty[]; // ✅ Backend uses RoomTypeWithRoomsResponseDTO
  province: number;
}

// ✅ Interface untuk room types sesuai RoomTypeWithRoomsResponseDTO.java
export interface RoomTypeWithRoomsForProperty {
  roomTypeId: string;
  name: string; // ✅ Backend uses 'name', not 'roomTypeName'
  description: string;
  price: number;
  rooms: RoomForProperty[]; // ✅ Backend has rooms array
}

// ✅ Interface untuk rooms sesuai RoomResponseDTO.java
export interface RoomForProperty {
  roomId: string;
  name: string; // ✅ Backend uses 'name', not 'roomName'
  status: number; // ✅ Backend uses 'status', not 'availabilityStatus'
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

export interface PropertyDetailForRoomType {
  propertyId: string;
  name: string;
  category: string;
  star: number;
}