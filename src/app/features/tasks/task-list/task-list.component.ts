import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { Task } from '../../../core/models/task.model';
import { TaskService } from '../../../core/services/task.service';
import { AuthStateService } from '../../../core/services/auth-state.service';
import { formatHttpError } from '../../../shared/utils/error.utils';

@Component({
  standalone: true,
  selector: 'app-task-list',
  imports: [CommonModule],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.css'
})
export class TaskListComponent implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly authState = inject(AuthStateService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  protected readonly tasks = signal<Task[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly userName = computed(() => this.authState.user()?.fullName ?? '');

  ngOnInit(): void {
    this.loadTasks();
  }

  protected loadTasks(): void {
    const user = this.authState.user();
    if (!user) {
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.taskService
      .getTasks(user.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (tasks) => {
          this.tasks.set(tasks);
          this.isLoading.set(false);
        },
        error: (error) => {
          this.errorMessage.set(formatHttpError(error, 'Unable to load tasks.'));
          this.isLoading.set(false);
        }
      });
  }

  protected deleteTask(task: Task): void {
    if (!confirm(`Delete “${task.title}”? This cannot be undone.`)) {
      return;
    }

    const user = this.authState.user();
    if (!user) {
      return;
    }

    this.taskService
      .deleteTask(user.id, task.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.loadTasks(),
        error: (error) => this.errorMessage.set(formatHttpError(error, 'Unable to delete the task.'))
      });
  }

  protected isOverdue(task: Task): boolean {
    const today = new Date();
    const deadline = new Date(task.deadline);
    today.setHours(0, 0, 0, 0);
    deadline.setHours(0, 0, 0, 0);
    return deadline.getTime() < today.getTime();
  }

  protected trackByTask(_: number, task: Task): string {
    return task.id;
  }

  protected navigateToEditor(task?: Task): void {
    const path = task ? ['/app/tasks', task.id, 'edit'] : ['/app/tasks', 'new'];
    this.router.navigate(path);
  }
}
