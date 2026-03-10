import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: 'books',
    loadComponent: () => import('./books/admin-books.component').then(m => m.AdminBooksComponent)
  },
  {
    path: 'categories',
    loadComponent: () => import('./categories/admin-categories.component').then(m => m.AdminCategoriesComponent)
  },
  { path: '', redirectTo: 'books', pathMatch: 'full' }
];
