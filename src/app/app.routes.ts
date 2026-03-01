import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login'
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./pages/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component').then(
        (m) => m.DashboardComponent
      )
  },
  {
  path: 'portfolio',
  loadComponent: () =>
    import('./pages/portfolio/portfolio.component').then(m => m.PortfolioComponent)
},
{
  path: 'view/:uid',
  loadComponent: () =>
    import('./pages/public-view/public-view.component')
      .then(m => m.PublicViewComponent)
},
{
  path: 'view/:uid',
  loadComponent: () =>
    import('./pages/public-portfolio/public-portfolio.component')
      .then(m => m.PublicPortfolioComponent)
},
  {
    path: '**',
    redirectTo: 'login'
  }
];
