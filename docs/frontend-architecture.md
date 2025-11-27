# Task Manager Front-End Architecture

## Goals
- Mirror the specification of the Task Manager API so the UI can plug into the backend once it is ready.
- Keep the app modular using Angular 17+ standalone components and feature folders.
- Centralize HTTP concerns (base URL, JWT header, error handling) to swap mock adapters for the real API easily.

## High-Level Structure
```
src/app
├── core
│   ├── models/        // DTOs shared across features
│   ├── services/      // Cross-cutting services (auth, api, storage)
│   ├── interceptors/  // HTTP interceptors
│   └── guards/        // Route guards (auth-only)
├── features
│   ├── auth/          // login/register/guard pages
│   ├── tasks/         // task list/detail/editor
│   └── profile/       // profile + password management
├── shared
│   ├── components/    // Reusable UI (form field, toolbar, empty state)
│   └── utils/         // Validation helpers, tokens
└── app-shell          // layout, navigation, and route host
```

## Routing
- `/auth/login` & `/auth/register` (public)
- `/app/tasks`, `/app/tasks/new`, `/app/tasks/:id/edit` (protected)
- `/app/profile`, `/app/profile/change-password` (protected)
- Wildcard redirects unauthenticated users to login and authenticated users to tasks.

The router uses lazy standalone components per feature to keep bundles small.

## State & Services
- `AuthStateService` stores the current user + JWT in `localStorage` and exposes readonly signals.
- `ApiClient` wraps Angular `HttpClient` adding base URL, JSON headers, and typed helpers.
- `TaskService` & `UserService` call backend endpoints via `ApiClient`. Until the API exists, they fall back to an in-memory mock adapter behind the same interface. Switching to the real API is handled by toggling a flag in the environment file.
- Route guard + HTTP interceptor enforce JWT usage.

## UI/UX Principles
- Responsive, single-column layout under 768px, two-column otherwise.
- Consistent spacing scale (4px multiples) defined in `styles.css`.
- Angular Reactive Forms with inline validation hints and submit disable logic.
- Toast-like alert banner component for success/error feedback.

## Next Steps
1. Scaffold the folder structure and shared styles.
2. Implement the core services/interceptors with a mock backend provider.
3. Build feature UIs iteratively: auth ➜ tasks ➜ profile.
4. Add unit tests for services and guards once behavior stabilizes.
