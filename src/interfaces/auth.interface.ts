// Authentication related interfaces

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  username: string
  name: string
  email: string
  password: string
  gender: boolean
  role: string
}

export interface UserInfo {
  id: string
  username: string
  name: string
  email: string
  role: string
  saldo: number
  gender: boolean
  createdAt: string
  updatedAt: string
}

export interface LoginResponse {
  token: string
  tokenType: string
  expiresIn: number
  user: UserInfo
}

export interface UpdateUserRequest {
  username?: string
  name?: string
  email?: string
  password?: string
  gender?: boolean
}

export interface CommonResponse<T> {
  status: number
  message: string
  timestamp: string
  data: T
}

