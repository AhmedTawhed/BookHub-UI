import { Component, OnInit, computed, effect, inject, signal, untracked } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Book } from '../../../core/models/book.model';
import { Category } from '../../../core/models/category.model';
import { BookService } from '../../../core/services/book.service';
import { CategoryService } from '../../../core/services/category.service';
import { FavoriteService } from '../../../core/services/favorite.service';
import { AuthStore } from '../../../core/store/auth.store';
import { BookCardComponent } from '../../../shared/components/book-card/book-card.component';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [ReactiveFormsModule, BookCardComponent],
  template: `
    <!-- Hero Banner -->
    <div class="bg-gradient-to-br from-gray-900 via-indigo-950 to-gray-900 text-white">
      <div class="max-w-7xl mx-auto px-6 py-14 text-center">
        <h1 class="text-4xl md:text-5xl font-extrabold mb-3 tracking-tight">
          Discover Your Next <span class="text-indigo-400">Great Read</span>
        </h1>
        <p class="text-gray-400 text-lg max-w-xl mx-auto mb-8">
          Browse our curated collection, read reviews, and build your reading list.
        </p>
        <div class="max-w-lg mx-auto relative">
          <svg class="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input type="text" [formControl]="searchControl" placeholder="Search by title or author..."
                 class="w-full bg-white/10 border border-white/20 rounded-xl pl-11 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white/15 transition text-sm" />
        </div>
      </div>
    </div>

    <div class="max-w-7xl mx-auto px-6 py-8">
      <!-- Filters row -->
      <div class="flex flex-wrap items-center gap-3 mb-6">
        <span class="text-sm text-gray-500 font-medium mr-1">Filter:</span>
        <select [formControl]="categoryControl"
                class="border border-gray-200 bg-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-700">
          <option [value]="0">All Categories</option>
          @for (cat of categories(); track cat.id) {
            <option [value]="cat.id">{{ cat.name }}</option>
          }
        </select>
        <select [formControl]="sortControl"
                class="border border-gray-200 bg-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-700">
          <option value="">Sort by...</option>
          <option value="title-asc">Title A–Z</option>
          <option value="title-desc">Title Z–A</option>
          <option value="author-asc">Author A–Z</option>
          <option value="rating-desc">Highest Rated</option>
        </select>
        @if (filteredBooks().length > 0) {
          <span class="ml-auto text-sm text-gray-400">{{ filteredBooks().length }} book{{ filteredBooks().length !== 1 ? 's' : '' }}</span>
        }
      </div>

      <!-- Loading Skeletons -->
      @if (loading()) {
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          @for (i of skeletons; track i) {
            <div class="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div class="h-36 bg-gray-200 animate-pulse"></div>
              <div class="p-4 space-y-3">
                <div class="h-3 bg-gray-200 rounded animate-pulse w-1/3"></div>
                <div class="h-4 bg-gray-200 rounded animate-pulse"></div>
                <div class="h-3 bg-gray-200 rounded animate-pulse w-2/3"></div>
              </div>
            </div>
          }
        </div>
      }

      <!-- Books Grid -->
      @if (!loading()) {
        @if (paginatedBooks().length === 0) {
          <div class="text-center py-24 text-gray-500">
            <div class="text-6xl mb-4">🔍</div>
            <p class="text-xl font-semibold text-gray-700">No books found</p>
            <p class="text-sm mt-2 text-gray-400">Try adjusting your search or filters</p>
            @if (searchText() || categoryId() !== 0) {
              <button (click)="clearFilters()"
                      class="mt-4 text-indigo-600 hover:text-indigo-700 text-sm font-medium underline">
                Clear filters
              </button>
            }
          </div>
        } @else {
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            @for (book of paginatedBooks(); track book.id) {
              <app-book-card
                [book]="book"
                [isFavorited]="favoriteIds().has(book.id)"
                [toggling]="togglingIds().has(book.id)"
                (favoriteToggle)="toggleFavorite($event)" />
            }
          </div>

          <!-- Pagination -->
          @if (totalPages() > 1) {
            <div class="flex items-center justify-center gap-3 mt-10">
              <button (click)="prevPage()" [disabled]="currentPage() === 0"
                      class="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium disabled:opacity-40 hover:bg-gray-50 transition-colors text-gray-700">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
                </svg>
                Previous
              </button>
              <span class="text-sm text-gray-500 px-2">
                Page <span class="font-semibold text-gray-900">{{ currentPage() + 1 }}</span> of {{ totalPages() }}
              </span>
              <button (click)="nextPage()" [disabled]="currentPage() >= totalPages() - 1"
                      class="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium disabled:opacity-40 hover:bg-gray-50 transition-colors text-gray-700">
                Next
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                </svg>
              </button>
            </div>
          }
        }
      }
    </div>
  `
})
export class BookListComponent implements OnInit {
  private bookService = inject(BookService);
  private categoryService = inject(CategoryService);
  private favoriteService = inject(FavoriteService);
  private titleService = inject(Title);
  protected auth = inject(AuthStore);

  protected loading = signal(true);
  protected categories = signal<Category[]>([]);
  protected favoriteIds = signal(new Set<number>());
  protected togglingIds = signal(new Set<number>());

  private allBooks = signal<Book[]>([]);
  protected currentPage = signal(0);
  private readonly pageSize = 12;
  protected skeletons = [1, 2, 3, 4, 5, 6, 7, 8];

  searchControl = new FormControl('', { nonNullable: true });
  categoryControl = new FormControl(0, { nonNullable: true });
  sortControl = new FormControl('', { nonNullable: true });

  protected searchText = toSignal(this.searchControl.valueChanges, { initialValue: '' });
  protected categoryId = toSignal(this.categoryControl.valueChanges, { initialValue: 0 });
  private sort = toSignal(this.sortControl.valueChanges, { initialValue: '' });

  constructor() {
    effect(() => {
      this.searchText(); this.categoryId(); this.sort();
      untracked(() => this.currentPage.set(0));
    });
  }

  protected filteredBooks = computed(() => {
    let result = this.allBooks();
    const search = this.searchText().toLowerCase();
    if (search) {
      result = result.filter(b =>
        b.title.toLowerCase().includes(search) ||
        b.author.toLowerCase().includes(search)
      );
    }
    const catId = Number(this.categoryId());
    if (catId > 0) {
      result = result.filter(b => b.categoryId === catId);
    }
    const [col, dir] = this.sort().split('-');
    if (col === 'title') {
      result = [...result].sort((a, b) =>
        dir === 'asc' ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title));
    } else if (col === 'author') {
      result = [...result].sort((a, b) => a.author.localeCompare(b.author));
    } else if (col === 'rating') {
      result = [...result].sort((a, b) => b.averageRating - a.averageRating);
    }
    return result;
  });

  protected totalPages = computed(() => Math.ceil(this.filteredBooks().length / this.pageSize));
  protected paginatedBooks = computed(() => {
    const start = this.currentPage() * this.pageSize;
    return this.filteredBooks().slice(start, start + this.pageSize);
  });

  ngOnInit() {
    this.titleService.setTitle('BookHub — Browse Books');
    this.bookService.getAllBooks().subscribe(books => {
      this.allBooks.set(books);
      this.loading.set(false);
    });
    this.categoryService.getAllCategories().subscribe(cats => this.categories.set(cats));
    if (this.auth.isUser()) {
      this.favoriteService.getFavorites().subscribe(favs => {
        this.favoriteIds.set(new Set(favs.map(f => f.bookId)));
      });
    }
  }

  clearFilters() {
    this.searchControl.reset('');
    this.categoryControl.reset(0);
    this.sortControl.reset('');
  }

  prevPage() { this.currentPage.update(p => p - 1); }
  nextPage() { this.currentPage.update(p => p + 1); }

  toggleFavorite(bookId: number) {
    if (this.togglingIds().has(bookId)) return;
    this.togglingIds.update(s => new Set(s).add(bookId));
    const done = () => this.togglingIds.update(s => { const n = new Set(s); n.delete(bookId); return n; });

    if (this.favoriteIds().has(bookId)) {
      this.favoriteService.removeFavorite(bookId).subscribe({
        next: () => { this.favoriteIds.update(s => { const n = new Set(s); n.delete(bookId); return n; }); done(); },
        error: done
      });
    } else {
      this.favoriteService.addFavorite(bookId).subscribe({
        next: () => { this.favoriteIds.update(s => new Set(s).add(bookId)); done(); },
        error: done
      });
    }
  }
}
