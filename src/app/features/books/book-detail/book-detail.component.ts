import { Component, OnInit, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { DatePipe } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Book } from '../../../core/models/book.model';
import { Review } from '../../../core/models/review.model';
import { BookService } from '../../../core/services/book.service';
import { FavoriteService } from '../../../core/services/favorite.service';
import { ReviewService } from '../../../core/services/review.service';
import { AuthStore } from '../../../core/store/auth.store';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, StarRatingComponent, DatePipe],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-4xl mx-auto px-6 py-8">
        <a routerLink="/books" class="inline-flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700 mb-6">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
          Back to Books
        </a>

        @if (loading()) {
          <div class="bg-white rounded-2xl border border-gray-100 h-64 animate-pulse"></div>
        }

        @if (!loading() && book()) {
          <!-- Book Info -->
          <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-6">
            <div class="flex flex-col sm:flex-row gap-8">
              <div class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl w-32 h-44 flex items-center justify-center flex-shrink-0 mx-auto sm:mx-0">
                <span class="text-5xl">📖</span>
              </div>
              <div class="flex-1">
                <span class="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">
                  {{ book()!.categoryName }}
                </span>
                <h1 class="text-2xl font-bold text-gray-900 mt-3 mb-1">{{ book()!.title }}</h1>
                <p class="text-gray-500 mb-4">by {{ book()!.author }}</p>
                <app-star-rating [rating]="book()!.averageRating" [count]="book()!.reviewCount" />
                <p class="text-gray-600 text-sm mt-4 leading-relaxed">
                  {{ book()!.description || 'No description available.' }}
                </p>

                <div class="flex flex-wrap gap-3 mt-6">
                  @if (auth.isUser()) {
                    <button (click)="toggleFavorite()"
                            [disabled]="togglingFav()"
                            [title]="isFavorited() ? 'Remove from favorites' : 'Add to favorites'"
                            class="flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed active:scale-95"
                            [class]="isFavorited()
                              ? 'border-red-300 bg-red-50 text-red-500 hover:bg-red-100'
                              : 'border-gray-200 text-gray-500 hover:bg-red-50 hover:border-red-300 hover:text-red-500'">
                      @if (togglingFav()) {
                        <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                        </svg>
                      } @else if (isFavorited()) {
                        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z"/>
                        </svg>
                      } @else {
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/>
                        </svg>
                      }
                      {{ togglingFav() ? '' : isFavorited() ? 'Saved' : 'Save' }}
                    </button>
                  }
                  @if (auth.isAdmin()) {
                    <a [routerLink]="['/admin/books']" [queryParams]="{edit: book()!.id}"
                       class="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-sm rounded-lg transition-colors">
                      ✏️ Edit Book
                    </a>
                    <button (click)="deleteBook()"
                            class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm rounded-lg transition-colors">
                      🗑 Delete Book
                    </button>
                  }
                </div>
              </div>
            </div>
          </div>

          <!-- Reviews -->
          <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 class="text-xl font-bold text-gray-900 mb-6">Reviews ({{ reviews().length }})</h2>

            @if (auth.isUser() && (!hasReviewed() || editingReviewId())) {
              <div class="bg-gray-50 rounded-xl p-5 mb-6 border border-gray-100">
                <h3 class="font-semibold text-gray-800 mb-4">{{ editingReviewId() ? 'Edit Your Review' : 'Write a Review' }}</h3>
                <form [formGroup]="reviewForm" (ngSubmit)="submitReview()">
                  <div class="mb-4">
                    <label class="block text-sm font-medium text-gray-700 mb-2">Rating</label>
                    <div class="flex gap-2">
                      @for (star of stars; track star) {
                        <button type="button" (click)="reviewForm.patchValue({ rating: star })"
                                [class]="star <= reviewForm.value.rating! ? 'text-amber-400' : 'text-gray-300'"
                                class="text-2xl hover:scale-110 transition-transform">★</button>
                      }
                    </div>
                  </div>
                  <div class="mb-4">
                    <label class="block text-sm font-medium text-gray-700 mb-1">Comment (optional)</label>
                    <textarea formControlName="comment" rows="3"
                              class="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                              placeholder="Share your thoughts..."></textarea>
                  </div>
                  <div class="flex gap-3">
                    <button type="submit" [disabled]="reviewForm.value.rating === 0 || submitting()"
                            class="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-6 py-2 rounded-lg transition-colors">
                      {{ submitting() ? 'Saving...' : editingReviewId() ? 'Save Changes' : 'Submit Review' }}
                    </button>
                    @if (editingReviewId()) {
                      <button type="button" (click)="cancelEdit()"
                              class="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-6 py-2 rounded-lg transition-colors">
                        Cancel
                      </button>
                    }
                  </div>
                </form>
              </div>
            }

            @if (reviews().length === 0) {
              <p class="text-gray-500 text-sm">No reviews yet. Be the first to review!</p>
            }
            @for (review of reviews(); track review.id) {
              <div class="border-b border-gray-100 py-4 last:border-0">
                <div class="flex items-start justify-between">
                  <div>
                    <app-star-rating [rating]="review.rating" [showCount]="false" />
                    @if (review.comment) {
                      <p class="text-gray-700 text-sm mt-2">{{ review.comment }}</p>
                    }
                    <p class="text-xs text-gray-400 mt-1">{{ review.createdAt | date:'mediumDate' }}</p>
                  </div>
                  @if (review.userId === auth.userId()) {
                    <div class="flex gap-3">
                      <button (click)="startEdit(review)"
                              class="text-xs text-indigo-400 hover:text-indigo-600 transition-colors">Edit</button>
                      <button (click)="deleteReview(review.id)"
                              class="text-xs text-red-400 hover:text-red-600 transition-colors">Delete</button>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  `
})
export class BookDetailComponent implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  private route = inject(ActivatedRoute);
  private bookService = inject(BookService);
  private reviewService = inject(ReviewService);
  private favoriteService = inject(FavoriteService);
  private router = inject(Router);
  private titleService = inject(Title);
  protected auth = inject(AuthStore);

  protected loading = signal(true);
  protected book = signal<Book | null>(null);
  protected reviews = signal<Review[]>([]);
  protected submitting = signal(false);
  protected isFavorited = signal(false);
  protected togglingFav = signal(false);
  protected hasReviewed = signal(false);
  protected editingReviewId = signal<number | null>(null);

  protected stars = [1, 2, 3, 4, 5];

  reviewForm = this.fb.group({
    rating: [0, [Validators.required, Validators.min(1)]],
    comment: ['']
  });

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.bookService.getBookById(id).subscribe(book => {
      this.book.set(book);
      this.titleService.setTitle(`BookHub — ${book.title}`);
      this.loading.set(false);
    });
    this.reviewService.getReviewsByBook(id).subscribe(reviews => {
      this.reviews.set(reviews);
      if (this.auth.userId()) {
        this.hasReviewed.set(reviews.some(r => r.userId === this.auth.userId()));
      }
    });
    if (this.auth.isUser()) {
      this.favoriteService.getFavorites().subscribe(favs => {
        this.isFavorited.set(favs.some(f => f.bookId === id));
      });
    }
  }

  toggleFavorite() {
    if (this.togglingFav()) return;
    this.togglingFav.set(true);
    const bookId = this.book()!.id;
    if (this.isFavorited()) {
      this.favoriteService.removeFavorite(bookId).subscribe({
        next: () => { this.isFavorited.set(false); this.togglingFav.set(false); },
        error: () => this.togglingFav.set(false)
      });
    } else {
      this.favoriteService.addFavorite(bookId).subscribe({
        next: () => { this.isFavorited.set(true); this.togglingFav.set(false); },
        error: () => this.togglingFav.set(false)
      });
    }
  }

  deleteBook() {
    if (!confirm('Delete this book?')) return;
    this.bookService.deleteBook(this.book()!.id).subscribe(() => {
      this.router.navigate(['/books']);
    });
  }

  startEdit(review: Review) {
    this.editingReviewId.set(review.id);
    this.reviewForm.patchValue({ rating: review.rating, comment: review.comment ?? '' });
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }

  cancelEdit() {
    this.editingReviewId.set(null);
    this.reviewForm.reset({ rating: 0, comment: '' });
  }

  submitReview() {
    if (this.reviewForm.invalid) return;
    const { rating, comment } = this.reviewForm.getRawValue();
    this.submitting.set(true);
    const editId = this.editingReviewId();

    const request = editId
      ? this.reviewService.updateReview(editId, { bookId: this.book()!.id, rating, comment })
      : this.reviewService.addReview({ bookId: this.book()!.id, rating, comment });

    request.subscribe({
      next: (review) => {
        if (editId) {
          this.reviews.update(r => r.map(rv => rv.id === editId ? review : rv));
          this.editingReviewId.set(null);
        } else {
          this.reviews.update(r => [review, ...r]);
          this.hasReviewed.set(true);
        }
        this.reviewForm.reset({ rating: 0, comment: '' });
        this.submitting.set(false);
      },
      error: () => this.submitting.set(false)
    });
  }

  deleteReview(reviewId: number) {
    if (!confirm('Delete your review?')) return;
    this.reviewService.deleteReview(reviewId).subscribe(() => {
      this.reviews.update(r => r.filter(rv => rv.id !== reviewId));
      this.hasReviewed.set(false);
    });
  }
}
