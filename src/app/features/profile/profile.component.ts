import { Component, OnInit, inject, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { AuthStore } from '../../core/store/auth.store';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 p-6">
      <div class="max-w-xl mx-auto">
        <h1 class="text-3xl font-bold text-gray-900 mb-8">👤 My Profile</h1>

        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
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

          <!-- Role Badge -->
          <div class="flex items-center gap-3 mb-6 pb-6 border-b border-gray-100">
            <div class="w-14 h-14 bg-indigo-100 rounded-full flex items-center justify-center text-2xl">
              {{ auth.isAdmin() ? '🛡️' : '👤' }}
            </div>
            <div>
              <p class="font-bold text-gray-900 text-lg">{{ auth.userName() }}</p>
              <span [class]="auth.isAdmin() ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'"
                    class="text-xs font-medium px-2 py-0.5 rounded-full">
                {{ auth.profile()?.role }}
              </span>
            </div>
          </div>

          <form [formGroup]="form" (ngSubmit)="save()" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input formControlName="userName" type="text"
                     class="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input formControlName="email" type="email"
                     class="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition" />
            </div>

            <div class="pt-4 border-t border-gray-100">
              <p class="text-sm font-medium text-gray-700 mb-3">Change Password (optional)</p>
              <div class="space-y-3">
                <input formControlName="currentPassword" type="password"
                       class="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                       placeholder="Current password" />
                <input formControlName="newPassword" type="password"
                       class="w-full border border-gray-200 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                       placeholder="New password" />
              </div>
            </div>

            <button type="submit" [disabled]="saving() || form.invalid"
                    class="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold py-3 rounded-lg transition-colors mt-2">
              {{ saving() ? 'Saving...' : 'Save Changes' }}
            </button>
          </form>
        </div>
      </div>
    </div>
  `
})
export class ProfileComponent implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  private authService = inject(AuthService);
  private titleService = inject(Title);
  protected auth = inject(AuthStore);

  protected saving = signal(false);
  protected successMsg = signal<string | null>(null);
  protected error = signal<string | null>(null);

  form = this.fb.group({
    userName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    currentPassword: [''],
    newPassword: ['']
  });

  ngOnInit() {
    this.titleService.setTitle('BookHub — My Profile');
    const profile = this.auth.profile();
    if (profile) {
      this.form.patchValue({ userName: profile.userName, email: profile.email });
    }
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set(null);
    const { userName, email, currentPassword, newPassword } = this.form.getRawValue();
    this.authService.updateProfile({ userName, email, currentPassword, newPassword }).subscribe({
      next: (updated) => {
        this.auth.setProfile(updated);
        this.form.patchValue({ currentPassword: '', newPassword: '' });
        this.saving.set(false);
        this.successMsg.set('Profile updated successfully!');
        setTimeout(() => this.successMsg.set(null), 3000);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to update profile.');
        this.saving.set(false);
      }
    });
  }
}
