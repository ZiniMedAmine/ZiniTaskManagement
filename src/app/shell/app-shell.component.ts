import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthStateService } from '../core/services/auth-state.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css'
})
export class AppShellComponent {
  private readonly authState = inject(AuthStateService);
  private readonly router = inject(Router);

  readonly user = this.authState.user;

  logout(): void {
    this.authState.logout();
    this.router.navigate(['/auth/login']);
  }
}
