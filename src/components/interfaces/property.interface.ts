// Request DTOs
export interface CreatePropertyRequest {
  propertyName: string; // ✅ Backend uses propertyName
  type: number; // 1: Hotel, 2: Villa, 3: Apartment
  address: string;
  province: number;
  description: string;
  ownerName: string;
  ownerId: string; // UUID as string
  roomTypes: CreateRoomTypeInPropertyRequest[]; // ✅ Array of room types
}

export interface UpdatePropertyRequest {
  propertyId: string;
  propertyName: string; // ✅ Update to match backend
  propertyType: number; // ✅ ADD: Can update type now
  address: string;
  province: number; // ✅ ADD: Can update province now
  description: string;
  roomTypes: UpdateRoomTypeRequest[]; // ✅ Add room types for update
}

// ✅ Add interface for room type update
export interface UpdateRoomTypeRequest {
  roomTypeId: string;
  price: number;
  description: string;
  capacity: number;
  facility: string;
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

// ✅ Update PropertyDetailUpdateResponse to match backend
export interface PropertyDetailUpdateResponse {
  propertyId: string;
  propertyName: string; // ✅ Match backend response
  type: number; // ✅ ADD: Include type
  province: number; // ✅ ADD: Include province
  address: string;
  description: string;
  roomTypes: RoomTypeDetailResponse[]; // ✅ Match backend
}

// ✅ Add interface for room type detail in update
export interface RoomTypeDetailResponse {
  roomTypeId: string;
  name: string;
  price: number;
  description: string;
  capacity: number;
  facility: string;
}

export interface PropertyDetailForRoomType {
  propertyId: string;
  name: string;
  category: string;
  star: number;
}

// ✅ Interface untuk room type dalam create property sesuai CreateRoomTypeRequestDTO.java
export interface CreateRoomTypeInPropertyRequest {
  name: string; // ✅ Backend uses 'name'
  price: number;
  description: string;
  capacity: number;
  facility: string;
  floor: number;
  unit: number;
}

// ✅ Room type name options with proper typing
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

// ✅ Add type for room type names
export type RoomTypeName = 
  | typeof ROOM_TYPE_OPTIONS[1][number]
  | typeof ROOM_TYPE_OPTIONS[2][number] 
  | typeof ROOM_TYPE_OPTIONS[3][number]