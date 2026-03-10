import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  standalone: true,
  template: `
    <footer class="bg-gray-900 text-gray-400 mt-auto">
      <div class="max-w-7xl mx-auto px-6 py-8">
        <div class="flex flex-col md:flex-row items-center justify-between gap-4">
          <div class="flex items-center gap-2 text-white font-bold text-lg">
            <span>📚</span>
            <span class="text-indigo-400">BookHub</span>
          </div>
          <p class="text-sm text-gray-500">© 2026 BookHub — Built with ASP.NET Core 9 & Angular 21</p>
          <div class="flex items-center gap-1 text-xs text-gray-600">
            <span class="w-2 h-2 rounded-full bg-green-500 inline-block"></span>
            All systems operational
          </div>
        </div>
      </div>
    </footer>
  `
})
export class FooterComponent {}
