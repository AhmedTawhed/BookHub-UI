import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Category, CategoryRequest } from '../models/category.model';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/category`;

  getAllCategories() {
    return this.http.get<ApiResponse<Category[]>>(`${this.baseUrl}/all`)
      .pipe(map(r => r.data));
  }

  addCategory(dto: CategoryRequest) {
    return this.http.post<ApiResponse<Category>>(`${this.baseUrl}`, dto)
      .pipe(map(r => r.data));
  }

  updateCategory(id: number, dto: CategoryRequest) {
    return this.http.put<ApiResponse<Category>>(`${this.baseUrl}/${id}`, dto)
      .pipe(map(r => r.data));
  }

  deleteCategory(id: number) {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${id}`);
  }
}
