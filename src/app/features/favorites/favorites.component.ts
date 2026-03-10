import { Component, OnInit, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { FavoriteBook } from '../../core/models/favorite.model';
import { FavoriteService } from '../../core/services/favorite.service';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-screen bg-gray-50 p-6">
      <div class="max-w-4xl mx-auto">
        <h1 class="text-3xl font-bold text-gray-900 mb-8">My Favorites</h1>

        @if (loading()) {
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            @for (i of skeletons; track i) {
              <div class="bg-white rounded-xl border border-gray-100 h-24 animate-pulse"></div>
            }
          </div>
        }

        @if (!loading()) {
          @if (favorites().length === 0) {
            <div class="text-center py-20 text-gray-500">
              <div class="text-5xl mb-4">📭</div>
              <p class="text-lg font-medium">No favorites yet</p>
              <p class="text-sm mt-1">Browse books and add them to your favorites!</p>
              <a routerLink="/books"
                 class="inline-block mt-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-6 py-3 rounded-lg transition-colors">
                Browse Books
              </a>
            </div>
          } @else {
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              @for (fav of favorites(); track fav.bookId) {
                <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center justify-between gap-4">
                  <div class="flex items-center gap-3">
                    <div class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg w-10 h-12 flex items-center justify-center flex-shrink-0">
                      <span class="text-lg">📖</span>
                    </div>
                    <div>
                      <a [routerLink]="['/books', fav.bookId]"
                         class="font-semibold text-gray-900 text-sm hover:text-indigo-600 transition-colors line-clamp-1">
                        {{ fav.bookTitle }}
                      </a>
                    </div>
                  </div>
                  <button (click)="remove(fav.bookId)"
                          [disabled]="removingIds().has(fav.bookId)"
                          title="Remove from favorites"
                          class="p-2 border rounded-lg transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed border-red-300 bg-red-50 text-red-500 hover:bg-red-100 active:scale-90 flex-shrink-0">
                    @if (removingIds().has(fav.bookId)) {
                      <svg class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                      </svg>
                    } @else {
                      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z"/>
                      </svg>
                    }
                  </button>
                </div>
              }
            </div>
          }
        }
      </div>
    </div>
  `
})
export class FavoritesComponent implements OnInit {
  private favoriteService = inject(FavoriteService);
  private titleService = inject(Title);

  protected loading = signal(true);
  protected favorites = signal<FavoriteBook[]>([]);
  protected removingIds = signal(new Set<number>());
  protected skeletons = [1, 2, 3, 4, 5, 6];

  ngOnInit() {
    this.titleService.setTitle('BookHub — My Favorites');
    this.favoriteService.getFavorites().subscribe(favs => {
      this.favorites.set(favs);
      this.loading.set(false);
    });
  }

  remove(bookId: number) {
    if (this.removingIds().has(bookId)) return;
    this.removingIds.update(s => new Set(s).add(bookId));
    this.favoriteService.removeFavorite(bookId).subscribe({
      next: () => {
        this.favorites.update(f => f.filter(fav => fav.bookId !== bookId));
        this.removingIds.update(s => { const n = new Set(s); n.delete(bookId); return n; });
      },
      error: () => this.removingIds.update(s => { const n = new Set(s); n.delete(bookId); return n; })
    });
  }
}
