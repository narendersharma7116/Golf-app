// app.routes.ts
import { Routes } from '@angular/router';

// Layout
import { MainLayoutComponent } from './layouts/main-layout/main-layout';

// Auth
import { AuthComponent } from './auth/auth';

// User
import { Dashboard } from './dashboard/dashboard';
import { ScorecardComponent } from './scorecard/scorecard';

// Admin
import { AdminScoreSetupComponent } from './admin-score-setup/admin-score-setup';
import { CoursesComponent } from './courses/courses';
import { TeeBoxesComponent } from './tee-boxes/tee-boxes';
import { HoleEditorComponent } from './hole-editor/hole-editor';

// Guard
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // 🟢 AUTH ROUTES
  { path: 'login', component: AuthComponent },
  { path: 'register', component: AuthComponent },

  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      // User
      { path: 'dashboard', component: Dashboard },
      { path: 'scorecard', component: ScorecardComponent },
      { path: 'start-round', loadComponent: () => import('./start-round/start-round').then(m => m.StartRoundComponent) },

      // Admin
      {
        path: 'admin',
        children: [
          { path: 'score-setup', component: AdminScoreSetupComponent },
          { path: 'courses', component: CoursesComponent },
          { path: 'tee-boxes', component: TeeBoxesComponent },
          { path: 'tee-boxes/:courseId', component: TeeBoxesComponent },
          { path: 'holes', component: HoleEditorComponent },
          { path: 'holes/:teeBoxId', component: HoleEditorComponent },
        ]
      },

      { path: '**', redirectTo: 'dashboard' }
    ]
  }
];
