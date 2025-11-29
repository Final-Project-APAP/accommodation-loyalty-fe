export enum BookingStatus {
  WAITING_FOR_PAYMENT = 0,
  PAYMENT_CONFIRMED = 1,
  CANCELLED = 2,
  REQUEST_REFUND = 3,
  DONE = 4
}

export enum RoomAvailabilityStatus {
  UNAVAILABLE = 0,
  AVAILABLE = 1,
}

export enum PropertyCategory {
  HOTEL = 1,
  VILLA = 2,
  APARTMENT = 3,
}