import { Routes } from '@angular/router';
import { AppShellComponent } from './shell/app-shell.component';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
	{ path: '', pathMatch: 'full', redirectTo: 'auth/login' },
	{
		path: 'auth',
		children: [
			{
				path: 'login',
				loadComponent: () =>
					import('./features/auth/login/login.component').then((m) => m.LoginComponent)
			},
			{
				path: 'register',
				loadComponent: () =>
					import('./features/auth/register/register.component').then((m) => m.RegisterComponent)
			},
			{ path: '', pathMatch: 'full', redirectTo: 'login' }
		]
	},
	{
		path: 'app',
		component: AppShellComponent,
		canActivate: [authGuard],
		canActivateChild: [authGuard],
		children: [
			{
				path: 'tasks',
				loadComponent: () =>
					import('./features/tasks/task-list/task-list.component').then((m) => m.TaskListComponent)
			},
			{
				path: 'tasks/new',
				loadComponent: () =>
					import('./features/tasks/task-editor/task-editor.component').then(
						(m) => m.TaskEditorComponent
					)
			},
			{
				path: 'tasks/:id/edit',
				loadComponent: () =>
					import('./features/tasks/task-editor/task-editor.component').then(
						(m) => m.TaskEditorComponent
					)
			},
			{
				path: 'profile',
				loadComponent: () =>
					import('./features/profile/profile.component').then((m) => m.ProfileComponent)
			},
			{
				path: 'profile/change-password',
				loadComponent: () =>
					import('./features/profile/change-password/change-password.component').then(
						(m) => m.ChangePasswordComponent
					)
			},
			{ path: '', pathMatch: 'full', redirectTo: 'tasks' }
		]
	},
	{ path: '**', redirectTo: 'auth/login' }
];
