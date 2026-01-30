import { Routes } from '@angular/router';
import { adminGuard } from 'src/app/core/guards/admin.guard';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

export const PATIENT_ROUTES: Routes = [
  {
    path: '',
    canActivate: [AuthGuard,adminGuard],
    loadComponent: () => 
      import('./patient-list/patient-list.component').then(c => c.PatientListComponent)
  },
  {
    path: 'new',
    canActivate: [AuthGuard,adminGuard],
    loadComponent: () => 
      import('./patient-form/patient-form.component').then(c => c.PatientFormComponent)
  },
  {
    path: 'edit/:id',
    canActivate: [AuthGuard,adminGuard],
    loadComponent: () => 
      import('./patient-form/patient-form.component').then(c => c.PatientFormComponent)
  },
  {
    path: 'view/:id',
    canActivate: [AuthGuard],
    loadComponent: () => 
      import('./patient-detail/patient-detail.component').then(c => c.PatientDetailComponent)
  }
];