import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { TaskService } from '../../../core/services/task.service';
import { AuthStateService } from '../../../core/services/auth-state.service';
import { Task } from '../../../core/models/task.model';
import { formatHttpError } from '../../../shared/utils/error.utils';

@Component({
  standalone: true,
  selector: 'app-task-editor',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './task-editor.component.html',
  styleUrl: './task-editor.component.css'
})
export class TaskEditorComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly taskService = inject(TaskService);
  private readonly authState = inject(AuthStateService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly taskId = signal<string | null>(null);

  protected readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: ['', [Validators.required, Validators.maxLength(1000)]],
    deadline: [this.todayISO(), Validators.required]
  });

  protected readonly minDate = this.todayISO();

  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly isEditMode = computed(() => Boolean(this.taskId()));

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const id = params.get('id');
      this.taskId.set(id);

      if (id) {
        this.fetchTask(id);
      } else {
        this.form.reset({ title: '', description: '', deadline: this.todayISO() });
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const user = this.authState.user();
    if (!user) {
      return;
    }

    const payload = this.form.getRawValue();
    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const request$ = this.isEditMode()
      ? this.taskService.updateTask(user.id, this.taskId()!, payload)
      : this.taskService.createTask(user.id, payload);

    request$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => this.router.navigate(['/app/tasks']),
      error: (error) => {
        this.errorMessage.set(
          formatHttpError(error, this.isEditMode() ? 'Unable to update the task.' : 'Unable to create the task.')
        );
        this.isSubmitting.set(false);
      }
    });
  }

  protected showError(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  private fetchTask(taskId: string): void {
    const user = this.authState.user();
    if (!user) {
      return;
    }

    this.isSubmitting.set(true);
    this.taskService
      .getTask(user.id, taskId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (task) => {
          this.populateForm(task);
          this.isSubmitting.set(false);
        },
        error: (error) => {
          this.errorMessage.set(formatHttpError(error, 'Unable to load the task.'));
          this.isSubmitting.set(false);
        }
      });
  }

  private populateForm(task: Task): void {
    this.form.patchValue({
      title: task.title,
      description: task.description,
      deadline: this.toInputDate(task.deadline)
    });
  }

  private toInputDate(value: string): string {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return this.todayISO();
    }
    return date.toISOString().split('T')[0];
  }

  private todayISO(): string {
    return new Date().toISOString().split('T')[0];
  }
}
