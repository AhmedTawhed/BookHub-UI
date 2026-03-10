import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { Book, BookRequest, GridRequest, PagedList } from '../models/book.model';

@Injectable({ providedIn: 'root' })
export class BookService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/book`;

  getAllBooks() {
    return this.http.get<ApiResponse<Book[]>>(`${this.baseUrl}/all`)
      .pipe(map(r => r.data));
  }

  getBookById(id: number) {
    return this.http.get<ApiResponse<Book>>(`${this.baseUrl}/${id}`)
      .pipe(map(r => r.data));
  }

  getPagedBooks(request: GridRequest) {
    let params = new HttpParams()
      .set('skip', request.skip)
      .set('take', request.take);
    if (request.searchText) params = params.set('searchText', request.searchText);
    if (request.sortColumn) params = params.set('sortColumn', request.sortColumn);
    if (request.sortDirection) params = params.set('sortDirection', request.sortDirection);
    return this.http.get<ApiResponse<PagedList<Book>>>(`${this.baseUrl}/paged`, { params })
      .pipe(map(r => r.data));
  }

  addBook(dto: BookRequest) {
    return this.http.post<ApiResponse<Book>>(`${this.baseUrl}`, dto)
      .pipe(map(r => r.data));
  }

  updateBook(id: number, dto: BookRequest) {
    return this.http.put<ApiResponse<Book>>(`${this.baseUrl}/${id}`, dto)
      .pipe(map(r => r.data));
  }

  deleteBook(id: number) {
    return this.http.delete<ApiResponse<null>>(`${this.baseUrl}/${id}`);
  }
}
