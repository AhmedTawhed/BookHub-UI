import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { AuthResponse, LoginRequest, RegisterRequest, UpdateProfileRequest, UserProfile } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/account`;

  login(dto: LoginRequest) {
    return this.http.post<ApiResponse<AuthResponse>>(`${this.baseUrl}/login`, dto)
      .pipe(map(r => r.data));
  }

  register(dto: RegisterRequest) {
    return this.http.post<ApiResponse<null>>(`${this.baseUrl}/register`, dto);
  }

  getProfile() {
    return this.http.get<ApiResponse<UserProfile>>(`${this.baseUrl}/profile`)
      .pipe(map(r => r.data));
  }

  updateProfile(dto: UpdateProfileRequest) {
    return this.http.put<ApiResponse<UserProfile>>(`${this.baseUrl}/profile`, dto)
      .pipe(map(r => r.data));
  }
}
