import { Routes } from '@angular/router';
import { adminGuard } from 'src/app/core/guards/admin.guard';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

export const USER_ROUTES: Routes = [
    {
        path: '',
        canActivate: [AuthGuard, adminGuard],
        loadComponent: () => import('./users-control.component').then(c => c.UsersControlComponent)
    },
    {
        path: 'user-management',
        canActivate: [AuthGuard, adminGuard],
        loadComponent: () => import('./users-control.component').then(c => c.UsersControlComponent)
    },
    {
        path: 'user-management/:id',
        canActivate: [AuthGuard, adminGuard],
        loadComponent: () => import('./form-users/form-users.component').then(c => c.FormUsersComponent)

    },
    {
        path: 'user-management-new',
        canActivate: [AuthGuard, adminGuard],
        loadComponent: () => import('./form-users/form-users.component').then(c => c.FormUsersComponent)

    },
];