import { Component, input } from '@angular/core';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  template: `
    <div class="flex items-center gap-0.5">
      @for (star of stars; track star) {
        <span [class]="star <= Math.round(rating()) ? 'text-amber-400' : 'text-gray-300'"
              class="text-lg leading-none">★</span>
      }
      @if (showCount()) {
        <span class="text-xs text-gray-500 ml-1">({{ count() }})</span>
      }
    </div>
  `
})
export class StarRatingComponent {
  rating = input<number>(0);
  count = input<number>(0);
  showCount = input<boolean>(true);
  protected stars = [1, 2, 3, 4, 5];
  protected Math = Math;
}
