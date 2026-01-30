import { Routes } from '@angular/router';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

export const SPECIALTY_ROUTES: Routes = [
  {
    path: '',
    canActivate: [AuthGuard],
    loadComponent: () => 
      import('./speciality-list/speciality-list.component').then(c => c.SpecialtyListComponent)
  },
  {
    path: 'new',
    canActivate: [AuthGuard],
    loadComponent: () => 
      import('./speciality-form/speciality-form.component').then(c => c.SpecialtyFormComponent)
  },
  {
    path: 'edit/:id',
    canActivate: [AuthGuard],
    loadComponent: () => 
      import('./speciality-form/speciality-form.component').then(c => c.SpecialtyFormComponent)
  },
  {
    path: 'view/:id',
    canActivate: [AuthGuard],
    loadComponent: () => 
      import('./speciality-detail/speciality-detail.component').then(c => c.SpecialtyDetailComponent)
  }
];