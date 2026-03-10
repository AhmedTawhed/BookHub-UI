export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  userName: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  userName: string;
  email: string;
}

export interface UserProfile {
  userName: string;
  email: string;
  role: string;
}

export interface UpdateProfileRequest {
  userName: string;
  email: string;
  currentPassword?: string;
  newPassword?: string;
}
