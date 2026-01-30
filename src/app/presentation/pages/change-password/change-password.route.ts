import { Routes } from '@angular/router';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

export const ROUTE_CHANGE: Routes = [
    {
        path: '',
        canActivate: [AuthGuard],
        loadComponent: () => import('./change-password.component').then(c => c.ChangePasswordComponent)
    },
]