export interface Book {
  id: number;
  title: string;
  author: string;
  description: string;
  categoryId: number;
  categoryName: string;
  averageRating: number;
  reviewCount: number;
}

export interface BookRequest {
  title: string;
  author: string;
  description: string;
  categoryId: number;
}

export interface PagedList<T> {
  items: T[];
  totalCount: number;
  numberOfPages: number;
}

export interface GridRequest {
  skip: number;
  take: number;
  searchText?: string;
  sortColumn?: string;
  sortDirection?: string;
}
