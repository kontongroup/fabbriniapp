import { Routes } from '@angular/router';
import { AuthGuard } from 'src/app/core/guards/auth.guard';

export const USER_ROUTES: Routes = [
    {
        path: 'profile/:id',
        canActivate: [AuthGuard],
        loadComponent: () => import('./user-profile/user-profile.component').then(c => c.UserProfileComponent)

    }
];