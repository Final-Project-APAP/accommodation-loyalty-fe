// Request DTOs
export interface CreateRoomTypeRequest {
  roomTypeName: string;
  description: string;
  price: number;
  capacity: number;
  propertyId: string;
}

export interface UpdateRoomTypeRequest {
  roomTypeId: string;
  roomTypeName: string;
  description: string;
  price: number;
  capacity: number;
}

export interface AddRoomTypesToPropertyRequest {
  propertyId: string;
  roomTypeIds: string[];
}

// ✅ FIX: Buat interface lokal untuk Property (jangan import)
interface PropertyForRoomType {
  propertyId: string;
  name: string;
  category: string;
  star: number;
}

// ✅ FIX: Buat interface lokal untuk Room
interface RoomForRoomType {
  roomId: string;
  roomName: string;
  availabilityStatus: number;
  createdDate: string;
  updatedAt: string;
}

// Response DTOs
export interface RoomTypeResponse {
  roomTypeId: string;
  roomTypeName: string;
  description: string;
  price: number;
  capacity: number;
  createdDate: string; // LocalDateTime format
  updatedAt: string; // LocalDateTime format
  property: PropertyForRoomType; // ✅ FIX: Gunakan interface lokal
}

export interface RoomTypeDetailResponse {
  roomTypeId: string;
  roomTypeName: string;
  description: string;
  price: number;
  capacity: number;
  createdDate: string; // LocalDateTime format
  updatedAt: string; // LocalDateTime format
  property: PropertyForRoomType; // ✅ FIX: Gunakan interface lokal
  rooms: RoomForRoomType[]; // ✅ FIX: Gunakan interface lokal
}

export interface RoomTypeWithRoomsResponse {
  roomTypeId: string;
  roomTypeName: string;
  description: string;
  price: number;
  capacity: number;
  createdDate: string; // LocalDateTime format
  updatedAt: string; // LocalDateTime format
  rooms: RoomForRoomType[]; // ✅ FIX: Gunakan interface lokal
}