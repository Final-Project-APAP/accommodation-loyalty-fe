// Request DTOs
export interface CreateRoomMaintenanceRequest {
  roomId: string;
  maintenanceStart: string; // LocalDateTime format: ISO string
  maintenanceEnd: string;   // LocalDateTime format: ISO string
}

// ✅ Response DTOs - sesuai backend RoomMaintenanceResponseDTO
export interface RoomMaintenanceResponse {
  roomId: string;
  maintenanceStart: string; // LocalDateTime format: ISO string
  maintenanceEnd: string;   // LocalDateTime format: ISO string
}

// ✅ Room Response - sesuai backend RoomResponseDTO
export interface RoomResponse {
  roomId: string;
  name: string;
  status: number; // 1 = Available, 0 = Not Available
}

// ✅ FIX: Interface lokal untuk RoomType
interface RoomTypeForRoom {
  roomTypeId: string;
  roomTypeName: string;
  description: string;
  price: number;
  capacity: number;
  createdDate: string;
  updatedAt: string;
}

// ✅ Extended Room Response untuk detail view
export interface RoomDetailResponse extends RoomResponse {
  roomType: RoomTypeForRoom;
  maintenanceRecords?: RoomMaintenanceResponse[];
}