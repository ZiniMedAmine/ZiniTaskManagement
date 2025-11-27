import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthCredentials, AuthSession, RegisterPayload } from '../models/auth.model';
import { MockBackendService } from './mock-backend.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private http: HttpClient, private mock: MockBackendService) {}

  register(payload: RegisterPayload): Observable<AuthSession> {
    if (environment.useMocks) {
      return this.mock.register(payload);
    }

    return this.http.post<AuthSession>(`${environment.apiUrl}/auth/register`, payload);
  }

  login(payload: AuthCredentials): Observable<AuthSession> {
    if (environment.useMocks) {
      return this.mock.login(payload);
    }

    return this.http.post<AuthSession>(`${environment.apiUrl}/auth/login`, payload);
  }
}
