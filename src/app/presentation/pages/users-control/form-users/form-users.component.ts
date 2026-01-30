import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';

import { UserService } from 'src/app/core/services/user.service';
import { User } from 'src/app/presentation/interfaces/user.model';
import { Role } from '../../auth/interfaces/RoleEnum';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-form-users',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    DropdownModule,
    ButtonModule,
    ToastModule
  ],
  templateUrl: './form-users.component.html',
  styleUrls: ['./form-users.component.scss'],
  providers: [MessageService]
})
export class FormUsersComponent {
  private route = inject(ActivatedRoute);
  public router = inject(Router);
  private userService = inject(UserService);
  private messageService = inject(MessageService);
  private authService = inject(AuthService);
  user: Partial<User> = {};
  userRoles = Object.entries(Role).map(([key, value]) => ({
    label: value,
    value: key
  }));

  isEdit = false;
  userId: string | null = null;

  ngOnInit(): void {
    this.userId = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!this.userId;

    if (this.isEdit) {
      this.loadUser();
    }
  }

  loadUser(): void {
    this.userService.getUser(this.userId!).subscribe({
      next: (data) => this.user = data,
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Usuário não encontrado.'
        });
        this.router.navigate(['/user-control/user-management']);
      }
    });
  }

  onSubmit(): void {
    const { fullName, email, userType } = this.user;

    if (!fullName || !email || userType === undefined || userType === null) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: 'Preencha todos os campos obrigatórios.'
      });
      return;
    }

    const request$: import('rxjs').Observable<any> = this.isEdit
      ? this.userService.updateUser(this.userId!, this.user)
      : this.authService.register({
        password: 'Default@123', confirmPassword: 'Default@123',
        username: this.user.fullName!, email: this.user.email!, userType: this.user.userType!
      },false);

    request$.subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: this.isEdit ? 'Usuário atualizado com sucesso.' : 'Usuário criado com sucesso.'
        });
        this.router.navigate(['/user-control']);
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Falha ao salvar usuário.'
        });
      }
    });
  }
}
