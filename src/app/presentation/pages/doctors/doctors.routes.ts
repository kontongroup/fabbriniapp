import { Routes } from '@angular/router';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

export const DOCTOR_ROUTES: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        loadComponent: () =>
            import('./doctor-list/doctor-list.component').then(c => c.DoctorListComponent)
    },
    {
        path: 'new',
        canActivate: [AuthGuard],
        loadComponent: () =>
            import('./doctor-form/doctor-form.component').then(c => c.DoctorFormComponent)
    },
    {
        path: 'edit/:id',
        canActivate: [AuthGuard],
        loadComponent: () =>
            import('./doctor-form/doctor-form.component').then(c => c.DoctorFormComponent)
    },
    {
        path: 'view/:id',
        canActivate: [AuthGuard],
        loadComponent: () =>
            import('./doctor-detail/doctor-detail.component').then(c => c.DoctorDetailComponent)
    }
];