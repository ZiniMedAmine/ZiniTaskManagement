import { Injectable } from '@angular/core';
import { defer, delay, of, throwError, Observable } from 'rxjs';
import { AuthCredentials, AuthSession, RegisterPayload } from '../models/auth.model';
import { ChangePasswordPayload, UpdateProfilePayload, User } from '../models/user.model';
import { Task, TaskPayload } from '../models/task.model';

interface StoredUser extends User {
  password: string;
}

interface MockDatabase {
  users: StoredUser[];
  tasks: Task[];
}

@Injectable({ providedIn: 'root' })
export class MockBackendService {
  private readonly storageKey = 'zini-task-manager-mock-db';
  private readonly latency = 350;
  private db: MockDatabase = this.load();

  register(payload: RegisterPayload): Observable<AuthSession> {
    return this.respond(() => {
      const normalizedEmail = payload.email.toLowerCase().trim();
      if (this.db.users.some((user) => user.email === normalizedEmail)) {
        throw new Error('An account with this email already exists.');
      }

      const user: StoredUser = {
        id: this.generateId(),
        email: normalizedEmail,
        fullName: payload.fullName.trim(),
        password: this.hash(payload.password)
      };

      this.db.users.push(user);
      this.persist();

      return this.buildSession(user);
    });
  }

  login(credentials: AuthCredentials): Observable<AuthSession> {
    return this.respond(() => {
      const normalizedEmail = credentials.email.toLowerCase().trim();
      const user = this.db.users.find((u) => u.email === normalizedEmail);
      if (!user || user.password !== this.hash(credentials.password)) {
        throw new Error('Invalid email or password.');
      }

      return this.buildSession(user);
    });
  }

  getProfile(userId: string): Observable<User> {
    return this.respond(() => this.sanitizeUser(this.findUser(userId)));
  }

  updateProfile(userId: string, payload: UpdateProfilePayload): Observable<User> {
    return this.respond(() => {
      const user = this.findUser(userId);
      user.fullName = payload.fullName.trim();
      this.persist();
      return this.sanitizeUser(user);
    });
  }

  changePassword(userId: string, payload: ChangePasswordPayload): Observable<void> {
    return this.respond(() => {
      const user = this.findUser(userId);
      if (user.password !== this.hash(payload.currentPassword)) {
        throw new Error('The current password is incorrect.');
      }

      if (payload.newPassword.trim().length < 6) {
        throw new Error('New password must be at least 6 characters.');
      }

      user.password = this.hash(payload.newPassword);
      this.persist();
    });
  }

  getTasks(userId: string): Observable<Task[]> {
    return this.respond(() =>
      this.db.tasks
        .filter((task) => task.userId === userId)
        .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    );
  }

  getTask(userId: string, taskId: string): Observable<Task> {
    return this.respond(() => this.getOwnedTask(userId, taskId));
  }

  createTask(userId: string, payload: TaskPayload): Observable<Task> {
    return this.respond(() => {
      this.ensureTaskPayload(payload);
      const task: Task = {
        id: this.generateId(),
        title: payload.title.trim(),
        description: payload.description.trim(),
        deadline: new Date(payload.deadline).toISOString(),
        userId
      };

      this.db.tasks.push(task);
      this.persist();
      return task;
    });
  }

  updateTask(userId: string, taskId: string, payload: TaskPayload): Observable<Task> {
    return this.respond(() => {
      this.ensureTaskPayload(payload);
      const task = this.getOwnedTask(userId, taskId);
      task.title = payload.title.trim();
      task.description = payload.description.trim();
      task.deadline = new Date(payload.deadline).toISOString();
      this.persist();
      return task;
    });
  }

  deleteTask(userId: string, taskId: string): Observable<void> {
    return this.respond(() => {
      const index = this.db.tasks.findIndex((task) => task.userId === userId && task.id === taskId);
      if (index === -1) {
        throw new Error('Task not found.');
      }

      this.db.tasks.splice(index, 1);
      this.persist();
    });
  }

  private ensureTaskPayload(payload: TaskPayload): void {
    if (!payload.title?.trim()) {
      throw new Error('Title must not be empty.');
    }

    if (!payload.description?.trim()) {
      throw new Error('Description must not be empty.');
    }

    if (!payload.deadline || Number.isNaN(Date.parse(payload.deadline))) {
      throw new Error('Please provide a valid deadline.');
    }
  }

  private respond<T>(factory: () => T): Observable<T> {
    return defer(() => {
      try {
        const value = factory();
        return of(value);
      } catch (error) {
        return throwError(() => (error instanceof Error ? error : new Error('Unexpected error')));
      }
    }).pipe(delay(this.latency));
  }

  private load(): MockDatabase {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as MockDatabase;
        parsed.tasks = parsed.tasks.map((task) => ({
          ...task,
          description: task.description ?? ''
        }));
        return parsed;
      }
    } catch {
      /* noop */
    }

    const seedUser: StoredUser = {
      id: this.generateId(),
      email: 'demo@taskmanager.dev',
      fullName: 'Demo User',
      password: this.hash('Password123')
    };

    const seedTasks: Task[] = [
      {
        id: this.generateId(),
        title: 'Review course materials',
        description: 'Skim lecture slides and summarize the key takeaways before next session.',
        deadline: new Date().toISOString(),
        userId: seedUser.id
      }
    ];

    const initial: MockDatabase = { users: [seedUser], tasks: seedTasks };
    localStorage.setItem(this.storageKey, JSON.stringify(initial));
    return initial;
  }

  private persist(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.db));
  }

  private findUser(id: string): StoredUser {
    const user = this.db.users.find((u) => u.id === id);
    if (!user) {
      throw new Error('User not found.');
    }
    return user;
  }

  private getOwnedTask(userId: string, taskId: string): Task {
    const task = this.db.tasks.find((t) => t.id === taskId && t.userId === userId);
    if (!task) {
      throw new Error('Task not found.');
    }
    return task;
  }

  private buildSession(user: StoredUser): AuthSession {
    return {
      token: btoa(`${user.id}:${user.email}`),
      user: this.sanitizeUser(user)
    };
  }

  private sanitizeUser(user: StoredUser): User {
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName
    };
  }

  private hash(value: string): string {
    return btoa(value.trim());
  }

  private generateId(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }

    return Math.random().toString(36).slice(2);
  }
}
