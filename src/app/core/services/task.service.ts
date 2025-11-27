import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { Task, TaskPayload } from '../models/task.model';
import { MockBackendService } from './mock-backend.service';

@Injectable({ providedIn: 'root' })
export class TaskService {
  constructor(private http: HttpClient, private mock: MockBackendService) {}

  getTasks(userId: string): Observable<Task[]> {
    if (environment.useMocks) {
      return this.mock.getTasks(userId);
    }

    return this.http.get<Task[]>(`${environment.apiUrl}/tasks`);
  }

  getTask(userId: string, id: string): Observable<Task> {
    if (environment.useMocks) {
      return this.mock.getTask(userId, id);
    }

    return this.http.get<Task>(`${environment.apiUrl}/tasks/${id}`);
  }

  createTask(userId: string, payload: TaskPayload): Observable<Task> {
    if (environment.useMocks) {
      return this.mock.createTask(userId, payload);
    }

    return this.http.post<Task>(`${environment.apiUrl}/tasks`, payload);
  }

  updateTask(userId: string, id: string, payload: TaskPayload): Observable<Task> {
    if (environment.useMocks) {
      return this.mock.updateTask(userId, id, payload);
    }

    return this.http.put<Task>(`${environment.apiUrl}/tasks/${id}`, payload);
  }

  deleteTask(userId: string, id: string): Observable<void> {
    if (environment.useMocks) {
      return this.mock.deleteTask(userId, id);
    }

    return this.http.delete<void>(`${environment.apiUrl}/tasks/${id}`);
  }
}
