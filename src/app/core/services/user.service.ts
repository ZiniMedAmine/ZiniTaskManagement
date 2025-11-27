import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ChangePasswordPayload, UpdateProfilePayload, User } from '../models/user.model';
import { MockBackendService } from './mock-backend.service';

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private http: HttpClient, private mock: MockBackendService) {}

  getProfile(userId: string): Observable<User> {
    if (environment.useMocks) {
      return this.mock.getProfile(userId);
    }

    return this.http.get<User>(`${environment.apiUrl}/auth/me`);
  }

  updateProfile(userId: string, payload: UpdateProfilePayload): Observable<User> {
    if (environment.useMocks) {
      return this.mock.updateProfile(userId, payload);
    }

    return this.http.put<User>(`${environment.apiUrl}/users/profile`, payload);
  }

  changePassword(userId: string, payload: ChangePasswordPayload): Observable<void> {
    if (environment.useMocks) {
      return this.mock.changePassword(userId, payload);
    }

    return this.http.put<void>(`${environment.apiUrl}/users/change-password`, payload);
  }
}
