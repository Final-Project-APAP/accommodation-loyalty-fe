import { PropertyDetailForRoomType } from './property.interface';
import { RoomResponse } from './room.interface';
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

// Response DTOs
export interface RoomTypeResponse {
  roomTypeId: string;
  roomTypeName: string;
  description: string;
  price: number;
  capacity: number;
  createdDate: string; // LocalDateTime format
  updatedAt: string; // LocalDateTime format
  property: PropertyDetailForRoomType;
}

export interface RoomTypeDetailResponse {
  roomTypeId: string;
  roomTypeName: string;
  description: string;
  price: number;
  capacity: number;
  createdDate: string; // LocalDateTime format
  updatedAt: string; // LocalDateTime format
  property: PropertyDetailForRoomType;
  rooms: RoomResponse[];
}

export interface RoomTypeWithRoomsResponse {
  roomTypeId: string;
  roomTypeName: string;
  description: string;
  price: number;
  capacity: number;
  createdDate: string; // LocalDateTime format
  updatedAt: string; // LocalDateTime format
  rooms: RoomResponse[];
}