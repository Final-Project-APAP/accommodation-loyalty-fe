// Request DTOs
export interface CreateRoomMaintenanceRequest {
  roomId: string;
  maintenanceDate: string; // LocalDate format: "yyyy-MM-dd"
  description: string;
  cost: number;
}

// ✅ FIX: Buat interface lokal untuk RoomType
interface RoomTypeForRoom {
  roomTypeId: string;
  roomTypeName: string;
  description: string;
  price: number;
  capacity: number;
  createdDate: string;
  updatedAt: string;
}

// Response DTOs
export interface RoomResponse {
  roomId: string;
  roomName: string;
  availabilityStatus: number;
  createdDate: string; // LocalDateTime format
  updatedAt: string; // LocalDateTime format
  roomType: RoomTypeForRoom; // ✅ FIX: Gunakan interface lokal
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