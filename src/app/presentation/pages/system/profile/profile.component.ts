import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { AuthService } from 'src/app/core/services/auth.service';
import { IUserProfile } from '../../auth/interfaces/IUserProfile';
import { Role } from '../../auth/interfaces/RoleEnum';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ProgressSpinnerModule, ButtonModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
  providers: [MessageService]
})
export class ProfileComponent {
  public profile: IUserProfile | null = null;
  public loading: boolean = false;
  public userRole: Role | null = null;
  public Role = Role;
  private readonly _router = inject(Router);
  private readonly _authService = inject(AuthService);
  private readonly _messageService = inject(MessageService);

  ngOnInit(): void {
    this.userRole = this._authService.getUserRole();
    this.getProfile();
  }

  private getProfile(): void {
    this.loading = true;

    this._authService.getProfile().subscribe({
      next: (profileData) => {
        this.profile = profileData;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this._messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Falha ao carregar dados do perfil.'
        });
      }
    });
  }

  public navigateToChangePassword(): void {
    this._router.navigate(['trocar-senha']);
  }
}
