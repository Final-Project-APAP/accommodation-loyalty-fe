export interface CommonResponseInterface<T> {
    data: T;
    message: string;
    status: number;
    timestamp: string;
}

export interface BaseResponseDTO<T> {
    data?: T;
    message: string;
    status: number;
    timestamp: string;
}