import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators, FormControl } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Category } from '../../../core/models/category.model';
import { CategoryService } from '../../../core/services/category.service';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 p-6">
      <div class="max-w-2xl mx-auto">
        <div class="flex items-center justify-between mb-8">
          <h1 class="text-3xl font-bold text-gray-900">🗂 Manage Categories</h1>
          <button (click)="openAdd()"
                  class="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors">
            + Add Category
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
            <h2 class="text-lg font-semibold text-gray-900 mb-4">
              {{ editingId() ? 'Edit Category' : 'Add Category' }}
            </h2>
            <form [formGroup]="categoryForm" (ngSubmit)="save()" class="flex gap-3">
              <input formControlName="name" type="text"
                     class="flex-1 border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                     placeholder="Category name..." />
              <button type="submit" [disabled]="saving() || categoryForm.invalid"
                      class="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors">
                {{ saving() ? 'Saving...' : (editingId() ? 'Update' : 'Add') }}
              </button>
              <button type="button" (click)="closeForm()"
                      class="bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium px-5 py-2.5 rounded-lg transition-colors">
                Cancel
              </button>
            </form>
          </div>
        }

        <!-- Search -->
        <div class="relative mb-4">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
          </svg>
          <input type="text" [formControl]="searchControl" placeholder="Search categories..."
                 class="w-full border border-gray-200 bg-white rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>

        <!-- List -->
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          @if (loading()) {
            <div class="p-8 text-center text-gray-400 animate-pulse">Loading categories...</div>
          } @else {
            @if (filteredCategories().length === 0) {
              <div class="p-8 text-center text-gray-400">
                {{ searchQuery() ? 'No categories match your search.' : 'No categories yet.' }}
              </div>
            }
            <ul class="divide-y divide-gray-50">
              @for (cat of filteredCategories(); track cat.id) {
                <li class="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                  <span class="font-medium text-gray-900">{{ cat.name }}</span>
                  <div class="flex gap-4">
                    <button (click)="openEdit(cat)"
                            class="text-indigo-600 hover:text-indigo-800 text-sm font-medium transition-colors">Edit</button>
                    <button (click)="delete(cat.id)"
                            class="text-red-500 hover:text-red-700 text-sm font-medium transition-colors">Delete</button>
                  </div>
                </li>
              }
            </ul>
          }
        </div>
      </div>
    </div>
  `
})
export class AdminCategoriesComponent implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  private categoryService = inject(CategoryService);
  private titleService = inject(Title);

  protected loading = signal(true);
  protected saving = signal(false);
  protected showForm = signal(false);
  protected editingId = signal<number | null>(null);
  protected categories = signal<Category[]>([]);
  protected successMsg = signal<string | null>(null);
  protected error = signal<string | null>(null);

  searchControl = new FormControl('', { nonNullable: true });
  protected searchQuery = toSignal(this.searchControl.valueChanges, { initialValue: '' });

  categoryForm = this.fb.group({
    name: ['', Validators.required]
  });

  protected filteredCategories = computed(() => {
    const q = this.searchQuery().toLowerCase();
    if (!q) return this.categories();
    return this.categories().filter(c => c.name.toLowerCase().includes(q));
  });

  ngOnInit() {
    this.titleService.setTitle('BookHub — Manage Categories');
    this.loadCategories();
  }

  loadCategories() {
    this.loading.set(true);
    this.categoryService.getAllCategories().subscribe(cats => {
      this.categories.set(cats);
      this.loading.set(false);
    });
  }

  openAdd() {
    this.categoryForm.reset();
    this.editingId.set(null);
    this.showForm.set(true);
  }

  openEdit(cat: Category) {
    this.categoryForm.patchValue({ name: cat.name });
    this.editingId.set(cat.id);
    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
    this.editingId.set(null);
    this.categoryForm.reset();
  }

  save() {
    if (this.categoryForm.invalid) return;
    this.saving.set(true);
    this.error.set(null);
    const id = this.editingId();
    const { name } = this.categoryForm.getRawValue();
    const request = id
      ? this.categoryService.updateCategory(id, { name })
      : this.categoryService.addCategory({ name });

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.loadCategories();
        this.showSuccess(id ? 'Category updated!' : 'Category added!');
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to save category.');
        this.saving.set(false);
      }
    });
  }

  delete(id: number) {
    if (!confirm('Delete this category?')) return;
    this.categoryService.deleteCategory(id).subscribe(() => {
      this.categories.update(c => c.filter(cat => cat.id !== id));
      this.showSuccess('Category deleted!');
    });
  }

  private showSuccess(msg: string) {
    this.successMsg.set(msg);
    setTimeout(() => this.successMsg.set(null), 3000);
  }
}
