import { Injectable, computed, effect, signal } from '@angular/core';
import { AuthSession } from '../models/auth.model';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private readonly storageKey = 'zini-task-manager-session';
  private readonly _session = signal<AuthSession | null>(this.loadFromStorage());

  readonly session = computed(() => this._session());
  readonly user = computed(() => this._session()?.user ?? null);
  readonly isAuthenticated = computed(() => Boolean(this._session()));

  constructor() {
    effect(() => {
      const snapshot = this._session();
      if (snapshot) {
        localStorage.setItem(this.storageKey, JSON.stringify(snapshot));
      } else {
        localStorage.removeItem(this.storageKey);
      }
    });
  }

  setSession(session: AuthSession | null): void {
    this._session.set(session);
  }

  updateUser(user: User): void {
    const current = this._session();
    if (!current) {
      return;
    }

    this._session.set({ ...current, user });
  }

  logout(): void {
    this._session.set(null);
  }

  private loadFromStorage(): AuthSession | null {
    try {
      const value = localStorage.getItem(this.storageKey);
      return value ? (JSON.parse(value) as AuthSession) : null;
    } catch {
      return null;
    }
  }
}
