import { RoomTypeResponse } from './roomtype.interface';
// Request DTOs
export interface CreateRoomMaintenanceRequest {
  roomId: string;
  maintenanceDate: string; // LocalDate format: "yyyy-MM-dd"
  description: string;
  cost: number;
}

// Response DTOs
export interface RoomResponse {
  roomId: string;
  roomName: string;
  availabilityStatus: number;
  createdDate: string; // LocalDateTime format
  updatedAt: string; // LocalDateTime format
  roomType: RoomTypeResponse;
}

export interface RoomMaintenanceResponse {
  maintenanceId: string;
  roomId: string;
  maintenanceDate: string; // LocalDate format
  description: string;
  cost: number;
  createdDate: string; // LocalDateTime format
  updatedAt: string; // LocalDateTime format
}