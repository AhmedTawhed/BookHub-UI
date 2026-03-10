import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { FavoriteBook } from '../models/favorite.model';

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/favoritebook`;

  getFavorites() {
    return this.http.get<ApiResponse<FavoriteBook[]>>(`${this.baseUrl}`)
      .pipe(map(r => r.data));
  }

  addFavorite(bookId: number) {
    return this.http.post<ApiResponse<FavoriteBook>>(`${this.baseUrl}/${bookId}`, {})
      .pipe(map(r => r.data));
  }

  removeFavorite(bookId: number) {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${bookId}`);
  }
}
