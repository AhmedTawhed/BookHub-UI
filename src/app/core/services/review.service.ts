import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Review, ReviewRequest } from '../models/review.model';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/review`;

  getReviewsByBook(bookId: number) {
    return this.http.get<ApiResponse<Review[]>>(`${this.baseUrl}/book/${bookId}`)
      .pipe(map(r => r.data));
  }

  getUserReviews() {
    return this.http.get<ApiResponse<Review[]>>(`${this.baseUrl}/user`)
      .pipe(map(r => r.data));
  }

  addReview(dto: ReviewRequest) {
    return this.http.post<ApiResponse<Review>>(`${this.baseUrl}`, dto)
      .pipe(map(r => r.data));
  }

  updateReview(reviewId: number, dto: ReviewRequest) {
    return this.http.put<ApiResponse<Review>>(`${this.baseUrl}/${reviewId}`, dto)
      .pipe(map(r => r.data));
  }

  deleteReview(reviewId: number) {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${reviewId}`);
  }
}
