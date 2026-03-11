import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div class="text-center">
        <p class="text-8xl font-black text-gray-200 select-none leading-none mb-2">404</p>
        <h1 class="text-2xl font-bold text-gray-900 mb-2">Page not found</h1>
        <p class="text-gray-500 mb-8">The page you're looking for doesn't exist or has been moved.</p>
        <a routerLink="/books"
           class="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium px-6 py-3 rounded-xl transition-colors">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
          Back to Books
        </a>
      </div>
    </div>
  `
})
export class NotFoundComponent {
  constructor() { inject(Title).setTitle('BookHub — Page Not Found'); }
}
