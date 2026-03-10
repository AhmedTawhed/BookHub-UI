import { Injectable, computed, signal } from '@angular/core';
import { UserProfile } from '../models/auth.model';
import { getClaimsFromToken } from '../utils/jwt.util';

@Injectable({ providedIn: 'root' })
export class AuthStore {
  private _token = signal<string | null>(localStorage.getItem('token'));
  private _profile = signal<UserProfile | null>(
    JSON.parse(localStorage.getItem('profile') || 'null')
  );
  private _userId = signal<string>(localStorage.getItem('userId') || '');

  readonly token = this._token.asReadonly();
  readonly profile = this._profile.asReadonly();
  readonly userId = this._userId.asReadonly();
  readonly isLoggedIn = computed(() => !!this._token());
  readonly isAdmin = computed(() => this._profile()?.role === 'Admin');
  readonly isUser = computed(() => this._profile()?.role === 'User');
  readonly userName = computed(() => this._profile()?.userName ?? '');

  setAuth(token: string, profile: UserProfile) {
    const claims = getClaimsFromToken(token);
    this._token.set(token);
    this._profile.set(profile);
    this._userId.set(claims.userId);
    localStorage.setItem('token', token);
    localStorage.setItem('profile', JSON.stringify(profile));
    localStorage.setItem('userId', claims.userId);
  }

  setProfile(profile: UserProfile) {
    this._profile.set(profile);
    localStorage.setItem('profile', JSON.stringify(profile));
  }

  logout() {
    this._token.set(null);
    this._profile.set(null);
    this._userId.set('');
    localStorage.removeItem('token');
    localStorage.removeItem('profile');
    localStorage.removeItem('userId');
  }
}
