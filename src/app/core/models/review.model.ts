export interface Review {
  id: number;
  rating: number;
  comment?: string;
  userId: string;
  bookId: number;
  createdAt: string;
}

export interface ReviewRequest {
  bookId: number;
  rating: number;
  comment?: string;
}
