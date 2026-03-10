import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthStore } from '../../../core/store/auth.store';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="bg-gray-900 text-white shadow-lg sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6">
        <div class="flex items-center justify-between h-16">
          <!-- Logo -->
          <a routerLink="/" class="flex items-center gap-2 text-xl font-bold text-indigo-400 tracking-tight hover:text-indigo-300 transition-colors">
            <span class="text-2xl">📚</span>
            <span>BookHub</span>
          </a>

          <!-- Desktop Nav -->
          <div class="hidden md:flex items-center gap-6 text-sm font-medium">
            <a routerLink="/books" routerLinkActive="text-indigo-400 border-b-2 border-indigo-400 pb-0.5"
               class="hover:text-indigo-300 transition-colors">Books</a>

            @if (auth.isAdmin()) {
              <a routerLink="/admin/books" routerLinkActive="text-indigo-400"
                 class="hover:text-indigo-300 transition-colors">Manage Books</a>
              <a routerLink="/admin/categories" routerLinkActive="text-indigo-400"
                 class="hover:text-indigo-300 transition-colors">Categories</a>
            }

            @if (auth.isLoggedIn()) {
              @if (auth.isUser()) {
                <a routerLink="/favorites" routerLinkActive="text-indigo-400"
                   class="hover:text-indigo-300 transition-colors flex items-center gap-1">
                  <span>❤️</span> Favorites
                </a>
              }
              <a routerLink="/profile" routerLinkActive="text-indigo-400"
                 class="hover:text-indigo-300 transition-colors flex items-center gap-1.5">
                <span class="w-7 h-7 bg-indigo-600 rounded-full flex items-center justify-center text-xs font-bold">
                  {{ auth.userName()?.charAt(0)?.toUpperCase() }}
                </span>
                {{ auth.userName() }}
              </a>
              <button (click)="logout()"
                      class="bg-red-600 hover:bg-red-700 px-4 py-1.5 rounded-lg transition-colors text-sm font-medium">
                Logout
              </button>
            } @else {
              <a routerLink="/auth/login" class="hover:text-indigo-300 transition-colors">Login</a>
              <a routerLink="/auth/register"
                 class="bg-indigo-600 hover:bg-indigo-700 px-4 py-1.5 rounded-lg transition-colors font-medium">
                Register
              </a>
            }
          </div>

          <!-- Mobile hamburger -->
          <button (click)="mobileOpen.set(!mobileOpen())"
                  class="md:hidden p-2 rounded-lg hover:bg-gray-700 transition-colors"
                  aria-label="Toggle menu">
            @if (mobileOpen()) {
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            } @else {
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            }
          </button>
        </div>

        <!-- Mobile Menu -->
        @if (mobileOpen()) {
          <div class="md:hidden border-t border-gray-700 py-3 space-y-1 pb-4">
            <a routerLink="/books" (click)="mobileOpen.set(false)"
               routerLinkActive="bg-gray-700 text-indigo-400"
               class="block px-4 py-2.5 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium">
              📚 Books
            </a>

            @if (auth.isAdmin()) {
              <a routerLink="/admin/books" (click)="mobileOpen.set(false)"
                 routerLinkActive="bg-gray-700 text-indigo-400"
                 class="block px-4 py-2.5 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium">
                Manage Books
              </a>
              <a routerLink="/admin/categories" (click)="mobileOpen.set(false)"
                 routerLinkActive="bg-gray-700 text-indigo-400"
                 class="block px-4 py-2.5 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium">
                Categories
              </a>
            }

            @if (auth.isLoggedIn()) {
              @if (auth.isUser()) {
                <a routerLink="/favorites" (click)="mobileOpen.set(false)"
                   routerLinkActive="bg-gray-700 text-indigo-400"
                   class="block px-4 py-2.5 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium">
                  ❤️ Favorites
                </a>
              }
              <a routerLink="/profile" (click)="mobileOpen.set(false)"
                 routerLinkActive="bg-gray-700 text-indigo-400"
                 class="block px-4 py-2.5 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium">
                👤 {{ auth.userName() }}
              </a>
              <div class="px-4 pt-2">
                <button (click)="logout()"
                        class="w-full bg-red-600 hover:bg-red-700 px-4 py-2.5 rounded-lg transition-colors text-sm font-medium text-left">
                  Logout
                </button>
              </div>
            } @else {
              <a routerLink="/auth/login" (click)="mobileOpen.set(false)"
                 class="block px-4 py-2.5 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium">
                Login
              </a>
              <div class="px-4 pt-1">
                <a routerLink="/auth/register" (click)="mobileOpen.set(false)"
                   class="block text-center bg-indigo-600 hover:bg-indigo-700 px-4 py-2.5 rounded-lg transition-colors text-sm font-medium">
                  Register
                </a>
              </div>
            }
          </div>
        }
      </div>
    </nav>
  `
})
export class NavbarComponent {
  protected auth = inject(AuthStore);
  private router = inject(Router);
  protected mobileOpen = signal(false);

  logout() {
    this.auth.logout();
    this.mobileOpen.set(false);
    this.router.navigate(['/auth/login']);
  }
}
