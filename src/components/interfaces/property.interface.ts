import { RoomTypeResponse } from './roomtype.interface';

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

// Response DTOs
export interface PropertyResponse {
  propertyId: string;
  name: string;
  description: string;
  address: string;
  category: string;
  star: number;
  phoneNumber: string;
  income: number;
  createdDate: string; // LocalDateTime format
  updatedAt: string; // LocalDateTime format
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
  createdDate: string; // LocalDateTime format
  updatedAt: string; // LocalDateTime format
  roomTypes: RoomTypeResponse[];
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
  createdDate: string; // LocalDateTime format
  updatedAt: string; // LocalDateTime format
}

export interface PropertyDetailForRoomType {
  propertyId: string;
  name: string;
  category: string;
  star: number;
}