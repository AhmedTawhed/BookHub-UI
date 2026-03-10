import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators, FormControl } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { Book } from '../../../core/models/book.model';
import { Category } from '../../../core/models/category.model';
import { BookService } from '../../../core/services/book.service';
import { CategoryService } from '../../../core/services/category.service';

@Component({
  selector: 'app-admin-books',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 p-6">
      <div class="max-w-6xl mx-auto">
        <div class="flex items-center justify-between mb-8">
          <h1 class="text-3xl font-bold text-gray-900">📚 Manage Books</h1>
          <button (click)="openAdd()"
                  class="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors">
            + Add Book
          </button>
        </div>

        @if (successMsg()) {
          <div class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-5 text-sm">
            {{ successMsg() }}
          </div>
        }
        @if (error()) {
          <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-5 text-sm">
            {{ error() }}
          </div>
        }

        <!-- Form -->
        @if (showForm()) {
          <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
            <h2 class="text-lg font-semibold text-gray-900 mb-5">
              {{ editingId() ? 'Edit Book' : 'Add New Book' }}
            </h2>
            <form [formGroup]="bookForm" (ngSubmit)="save()" class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input formControlName="title" type="text"
                       class="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Author</label>
                <input formControlName="author" type="text"
                       class="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div class="md:col-span-2">
                <label class="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea formControlName="description" rows="3"
                          class="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"></textarea>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select formControlName="categoryId"
                        class="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  <option [value]="0" disabled>Select category...</option>
                  @for (cat of categories(); track cat.id) {
                    <option [value]="cat.id">{{ cat.name }}</option>
                  }
                </select>
              </div>
              <div class="flex items-end gap-3">
                <button type="submit" [disabled]="saving() || bookForm.invalid"
                        class="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-6 py-2.5 rounded-lg transition-colors">
                  {{ saving() ? 'Saving...' : (editingId() ? 'Update' : 'Add Book') }}
                </button>
                <button type="button" (click)="closeForm()"
                        class="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-6 py-2.5 rounded-lg transition-colors">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        }

        <!-- Search -->
        <div class="relative mb-4">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input type="text" [formControl]="searchControl" placeholder="Search by title or author..."
                 class="w-full border border-gray-200 bg-white rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>

        <!-- Table -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          @if (loading()) {
            <div class="p-8 text-center text-gray-400 animate-pulse">Loading books...</div>
          } @else {
            <table class="w-full text-sm">
              <thead class="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th class="text-left px-6 py-4">
                    <button (click)="sortBy('title')" class="flex items-center gap-1 font-semibold text-gray-700 hover:text-indigo-600 transition-colors">
                      Title
                      <span class="text-xs">{{ sortCol() === 'title' ? (sortDir() === 'asc' ? '▲' : '▼') : '↕' }}</span>
                    </button>
                  </th>
                  <th class="text-left px-6 py-4 hidden md:table-cell">
                    <button (click)="sortBy('author')" class="flex items-center gap-1 font-semibold text-gray-700 hover:text-indigo-600 transition-colors">
                      Author
                      <span class="text-xs">{{ sortCol() === 'author' ? (sortDir() === 'asc' ? '▲' : '▼') : '↕' }}</span>
                    </button>
                  </th>
                  <th class="text-left px-6 py-4 hidden sm:table-cell">
                    <button (click)="sortBy('category')" class="flex items-center gap-1 font-semibold text-gray-700 hover:text-indigo-600 transition-colors">
                      Category
                      <span class="text-xs">{{ sortCol() === 'category' ? (sortDir() === 'asc' ? '▲' : '▼') : '↕' }}</span>
                    </button>
                  </th>
                  <th class="text-left px-6 py-4 hidden lg:table-cell">
                    <button (click)="sortBy('rating')" class="flex items-center gap-1 font-semibold text-gray-700 hover:text-indigo-600 transition-colors">
                      Rating
                      <span class="text-xs">{{ sortCol() === 'rating' ? (sortDir() === 'asc' ? '▲' : '▼') : '↕' }}</span>
                    </button>
                  </th>
                  <th class="text-right px-6 py-4 font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-50">
                @for (book of filteredBooks(); track book.id) {
                  <tr class="hover:bg-gray-50 transition-colors">
                    <td class="px-6 py-4 font-medium text-gray-900">{{ book.title }}</td>
                    <td class="px-6 py-4 text-gray-600 hidden md:table-cell">{{ book.author }}</td>
                    <td class="px-6 py-4 hidden sm:table-cell">
                      <span class="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded-full">{{ book.categoryName }}</span>
                    </td>
                    <td class="px-6 py-4 text-amber-500 hidden lg:table-cell">★ {{ book.averageRating }}</td>
                    <td class="px-6 py-4 text-right">
                      <button (click)="openEdit(book)"
                              class="text-indigo-600 hover:text-indigo-800 font-medium mr-4 transition-colors">Edit</button>
                      <button (click)="delete(book.id)"
                              class="text-red-500 hover:text-red-700 font-medium transition-colors">Delete</button>
                    </td>
                  </tr>
                }
                @if (filteredBooks().length === 0) {
                  <tr>
                    <td colspan="5" class="px-6 py-10 text-center text-gray-400">No books match your search.</td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
      </div>
    </div>
  `
})
export class AdminBooksComponent implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  private bookService = inject(BookService);
  private categoryService = inject(CategoryService);
  private titleService = inject(Title);
  private route = inject(ActivatedRoute);

  protected loading = signal(true);
  protected saving = signal(false);
  protected showForm = signal(false);
  protected editingId = signal<number | null>(null);
  protected books = signal<Book[]>([]);
  protected categories = signal<Category[]>([]);
  protected successMsg = signal<string | null>(null);
  protected error = signal<string | null>(null);

  searchControl = new FormControl('', { nonNullable: true });
  sortControl = new FormControl<'title' | 'author' | 'category' | 'rating' | ''>('', { nonNullable: true });
  sortDirControl = new FormControl<'asc' | 'desc'>('asc', { nonNullable: true });

  private searchQuery = toSignal(this.searchControl.valueChanges, { initialValue: '' });
  protected sortCol = toSignal(this.sortControl.valueChanges, { initialValue: '' as 'title' | 'author' | 'category' | 'rating' | '' });
  protected sortDir = toSignal(this.sortDirControl.valueChanges, { initialValue: 'asc' as 'asc' | 'desc' });

  bookForm = this.fb.group({
    title: ['', Validators.required],
    author: ['', Validators.required],
    description: ['', Validators.required],
    categoryId: [0, [Validators.required, Validators.min(1)]]
  });

  protected filteredBooks = computed(() => {
    const q = this.searchQuery().toLowerCase();
    let result = q
      ? this.books().filter(b =>
          b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
      : [...this.books()];

    const col = this.sortCol();
    const dir = this.sortDir();
    if (col === 'title') {
      result.sort((a, b) => dir === 'asc' ? a.title.localeCompare(b.title) : b.title.localeCompare(a.title));
    } else if (col === 'author') {
      result.sort((a, b) => dir === 'asc' ? a.author.localeCompare(b.author) : b.author.localeCompare(a.author));
    } else if (col === 'category') {
      result.sort((a, b) => dir === 'asc' ? a.categoryName.localeCompare(b.categoryName) : b.categoryName.localeCompare(a.categoryName));
    } else if (col === 'rating') {
      result.sort((a, b) => dir === 'asc' ? a.averageRating - b.averageRating : b.averageRating - a.averageRating);
    }
    return result;
  });

  ngOnInit() {
    this.titleService.setTitle('BookHub — Manage Books');
    this.categoryService.getAllCategories().subscribe(cats => this.categories.set(cats));
    this.loadBooks();
  }

  loadBooks() {
    this.loading.set(true);
    this.bookService.getAllBooks().subscribe(books => {
      this.books.set(books);
      this.loading.set(false);
      const editId = this.route.snapshot.queryParamMap.get('edit');
      if (editId) {
        const book = books.find(b => b.id === Number(editId));
        if (book) {
          this.openEdit(book);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    });
  }

  openAdd() {
    this.bookForm.reset({ title: '', author: '', description: '', categoryId: 0 });
    this.editingId.set(null);
    this.showForm.set(true);
  }

  openEdit(book: Book) {
    this.bookForm.patchValue({ title: book.title, author: book.author, description: book.description, categoryId: book.categoryId });
    this.editingId.set(book.id);
    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  save() {
    if (this.bookForm.invalid) return;
    this.saving.set(true);
    this.error.set(null);
    const id = this.editingId();
    const data = this.bookForm.getRawValue();
    const request = id
      ? this.bookService.updateBook(id, data)
      : this.bookService.addBook(data);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.loadBooks();
        this.showSuccess(id ? 'Book updated!' : 'Book added!');
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to save book.');
        this.saving.set(false);
      }
    });
  }

  delete(id: number) {
    if (!confirm('Delete this book?')) return;
    this.bookService.deleteBook(id).subscribe(() => {
      this.books.update(b => b.filter(book => book.id !== id));
      this.showSuccess('Book deleted!');
    });
  }

  sortBy(col: 'title' | 'author' | 'category' | 'rating') {
    if (this.sortControl.value === col) {
      this.sortDirControl.setValue(this.sortDirControl.value === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortControl.setValue(col);
      this.sortDirControl.setValue('asc');
    }
  }

  private showSuccess(msg: string) {
    this.successMsg.set(msg);
    setTimeout(() => this.successMsg.set(null), 3000);
  }
}
