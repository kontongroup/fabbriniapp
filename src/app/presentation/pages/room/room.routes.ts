import { Routes } from '@angular/router';
import { AuthGuard } from 'src/app/core/guards/auth.guard';
import { roomGuard } from 'src/app/core/guards/room.guard';

export const PEER_CHAT_ROUTES: Routes = [
    {
        path: ':appointmentId',
        canActivate: [AuthGuard, roomGuard],
        loadComponent: () =>
            import('./video-chat/video-chat.component').then(c => c.VideoChatComponent)
    }
];