import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { AuthStateService } from '../../core/services/auth-state.service';
import { UserService } from '../../core/services/user.service';
import { formatHttpError } from '../../shared/utils/error.utils';

@Component({
  standalone: true,
  selector: 'app-profile',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly authState = inject(AuthStateService);
  private readonly userService = inject(UserService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly form = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: [{ value: '', disabled: true }]
  });

  protected readonly isSaving = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  ngOnInit(): void {
    const user = this.authState.user();
    if (user) {
      this.form.patchValue({ fullName: user.fullName, email: user.email });
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const user = this.authState.user();
    if (!user) {
      return;
    }

    this.isSaving.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.userService
      .updateProfile(user.id, { fullName: this.form.controls.fullName.value })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (updated) => {
          this.authState.updateUser(updated);
          this.form.controls.fullName.setValue(updated.fullName);
          this.isSaving.set(false);
          this.successMessage.set('Profile updated successfully.');
        },
        error: (error) => {
          this.errorMessage.set(formatHttpError(error, 'Unable to update profile.'));
          this.isSaving.set(false);
        }
      });
  }

  protected showError(controlName: 'fullName'): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }
}
