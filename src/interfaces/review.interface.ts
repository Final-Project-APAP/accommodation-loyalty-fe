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
  accommodationId: string;
  overallRating: number;
  cleanliness: number;
  facility: number;
  service: number;
  value: number;
  comment: string;
  createdDate: string;
  customerId: string;
  propertyId: string;
}

export interface BaseResponseDTO<T> {
  status: number;
  message: string;
  data: T;
  timestamp: string;
}

export interface ReviewApiResponse extends BaseResponseDTO<ReviewResponse> {}

export interface ReviewListApiResponse extends BaseResponseDTO<ReviewResponse[]> {}