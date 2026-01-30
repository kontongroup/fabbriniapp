import { Routes } from '@angular/router';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

export const APPOINTMENT_ROUTES: Routes = [
    {
        path: '', canActivate: [AuthGuard],
        loadComponent: () => import('./appointment-list/appointment-list.component').then(c => c.AppointmentListComponent)

    },
    {
        path: 'detail/:id', canActivate: [AuthGuard],
        loadComponent: () => import('./appointments-details/appointments-details.component').then(c => c.AppointmentsDetailsComponent)
    },
    {
        path: 'new', canActivate: [AuthGuard],
        loadComponent: () => import('./appointment-form/appointment-form.component').then(c => c.AppointmentFormComponent)
    },
    {
        path: 'edit/:id', canActivate: [AuthGuard],
        loadComponent: () => import('./appointment-form/appointment-form.component').then(c => c.AppointmentFormComponent)
    }
];