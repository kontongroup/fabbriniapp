import { ExtraOptions, Routes } from '@angular/router';

import { AuthGuard } from './core/guards/auth.guard';
import { AppLayoutComponent } from './layout/app.layout.component';

export const routes: Routes = [
    {
        path: '',
        component: AppLayoutComponent,
        canActivate: [AuthGuard],
        children: [
            {
                path: 'home',
                loadChildren: () => import('../app/presentation/pages/home/routing.routes').then(c => c.HOME_ROUTES)
            },
            {
                path: 'contact',
                loadChildren: () => import('../app/presentation/pages/contact/contact.routes').then(c => c.CONTACT_ROUTES)
            },
            {
                path: 'system',
                loadChildren: () => import('../app/presentation/pages/system/system.routes').then(c => c.SYSTEM_ROUTES)
            },
            {
                path: 'profile/:id',
                loadChildren: () => import('../app/presentation/pages/user/user.routes').then(c => c.USER_ROUTES)
            },
            {
                path: 'appointments',
                loadChildren: () => import('../app/presentation/pages/appointments/appointments.routes').then(c => c.APPOINTMENT_ROUTES)
            },
            {
                path: 'doctors',
                loadChildren: () => import('../app/presentation/pages/doctors/doctors.routes').then(c => c.DOCTOR_ROUTES)
            },
            {
                path: 'patients',
                loadChildren: () => import('../app/presentation/pages/patient/patients.routes').then(c => c.PATIENT_ROUTES)
            },
            {
                path: 'especialidades',
                loadChildren: () => import('../app/presentation/pages/speciality/speciality.routes').then(c => c.SPECIALTY_ROUTES)
            },
            {
                path: 'rooms',
                loadChildren: () => import('../app/presentation/pages/room/room.routes').then(c => c.PEER_CHAT_ROUTES)
            },
            {
                path: 'user-control',
                loadChildren: () => import('../app/presentation/pages/users-control/user-control.routes').then(c => c.USER_ROUTES)
            },
            {
                path: 'trocar-senha',
                loadChildren: () => import('../app/presentation/pages/change-password/change-password.route').then(c => c.ROUTE_CHANGE)
            },
        ]
    },
    {
        path: 'auth',
        loadChildren: () => import('../app/presentation/pages/auth/auth.routes').then((c) => c.AUTH_ROUTES)
    },
    {
        path: '**',
        redirectTo: 'home'
    },
];

export const routerConfig: ExtraOptions = {
    scrollPositionRestoration: 'enabled',
    anchorScrolling: 'enabled',
    onSameUrlNavigation: 'reload',
};