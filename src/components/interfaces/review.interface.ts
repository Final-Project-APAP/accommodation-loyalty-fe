export interface CreateReviewRequest {
  bookingId: string;
  cleanlinessRating: number;
  facilityRating: number;
  serviceRating: number;
  valueRating: number;
  comment: string;
}

export interface ReviewResponse {
  reviewId: string;
  bookingId: string;
  customerId: string;
  propertyId: string;
  overallRating: number;
  cleanliness: number;
  facility: number;
  service: number;
  value: number;
  comment: string;
  createdDate: string;
  updatedDate?: string;
  deletedDate?: string | null;
}

export interface BaseResponseDTO<T> {
  status: number;
  message: string;
  data: T;
  timestamp: string;
}

export interface ReviewApiResponse extends BaseResponseDTO<ReviewResponse> {}

export interface ReviewListApiResponse extends BaseResponseDTO<ReviewResponse[]> {}