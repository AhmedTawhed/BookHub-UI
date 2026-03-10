import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Book } from '../../../core/models/book.model';
import { AuthStore } from '../../../core/store/auth.store';
import { StarRatingComponent } from '../star-rating/star-rating.component';

@Component({
  selector: 'app-book-card',
  standalone: true,
  imports: [RouterLink, StarRatingComponent],
  template: `
    <div class="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow border border-gray-100 flex flex-col h-full">
      <div class="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-t-xl h-36 flex items-center justify-center">
        <span class="text-5xl">📖</span>
      </div>

      <div class="p-4 flex flex-col flex-1">
        <span class="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full w-fit mb-2">
          {{ book().categoryName }}
        </span>
        <h3 class="font-bold text-gray-900 text-sm leading-tight mb-1 line-clamp-2">{{ book().title }}</h3>
        <p class="text-xs text-gray-500 mb-3">by {{ book().author }}</p>

        <div class="mt-auto">
          <app-star-rating [rating]="book().averageRating" [count]="book().reviewCount" />

          <div class="flex gap-2 mt-3">
            <a [routerLink]="['/books', book().id]"
               class="flex-1 text-center bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium py-2 px-3 rounded-lg transition-colors">
              View Details
            </a>
            @if (auth.isUser()) {
              <button (click)="favoriteToggle.emit(book().id)"
                      [disabled]="toggling()"
                      [title]="isFavorited() ? 'Remove from favorites' : 'Add to favorites'"
                      class="p-2 border rounded-lg transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                      [class]="isFavorited()
                        ? 'border-red-300 bg-red-50 text-red-500 hover:bg-red-100 active:scale-90'
                        : 'border-gray-200 text-gray-300 hover:bg-red-50 hover:border-red-300 hover:text-red-400 active:scale-90'">
                @if (toggling()) {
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
              </button>
            }
          </div>
        </div>
      </div>
    </div>
  `
})
export class BookCardComponent {
  book = input.required<Book>();
  isFavorited = input<boolean>(false);
  toggling = input<boolean>(false);
  favoriteToggle = output<number>();
  protected auth = inject(AuthStore);
}
