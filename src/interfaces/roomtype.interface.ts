// Request DTOs
export interface CreateRoomTypeRequest {
  name: string;
  price: number;
  description: string;
  capacity: number;
  facility: string;
  floor: number;
  unit: number;
}

// ✅ ADD: Interface untuk request ke backend (include propertyType)
export interface CreateRoomTypeRequestWithType extends CreateRoomTypeRequest {
  propertyType: number; // ✅ ADD: Backend perlu property type
}

export interface UpdateRoomTypeRequest {
  roomTypeId: string;
  price: number;
  description: string;
  capacity: number;
  facility: string;
}

export interface AddRoomTypesToPropertyRequest {
  propertyId: string;
  propertyType: number; // ✅ ADD: Send property type ke backend
  roomTypes: CreateRoomTypeRequest[];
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
  name: string;
  price: number;
  description: string;
  capacity: number;
  facility: string;
  floor: number;
  unit: number;
  createdDate: string;
  updatedAt: string;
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

// ✅ Room type options berdasarkan property type
export const ROOM_TYPE_OPTIONS = {
  1: [ // Hotel
    'Single Room',
    'Double Room', 
    'Deluxe Room',
    'Superior Room',
    'Suite',
    'Family Room'
  ] as const,
  2: [ // Villa
    'Luxury',
    'Beachfront',
    'Mountside',
    'Eco-friendly',
    'Romantic'
  ] as const,
  3: [ // Apartment
    'Studio',
    '1BR',
    '2BR', 
    '3BR',
    'Penthouse'
  ] as const
} as const

// ✅ Add interface sesuai backend PropertyDetailForRoomTypeDTO
export interface PropertyDetailForRoomType {
  propertyId: string;
  propertyName: string;
  propertyType: number;
  activeStatus: number;
  address: string;
  description: string;
  ownerName: string;
  ownerId: string;
  province: number;
  createdDate: string;
  updatedAt: string;
}