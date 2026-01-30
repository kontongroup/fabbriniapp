import { CommonModule, DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';

import { UserService } from 'src/app/core/services/user.service';
import { User } from '../../interfaces/user.model';
import { Role, RoleNumeric } from '../auth/interfaces/RoleEnum';

@Component({
  selector: 'app-users-control',
  standalone: true,
  imports: [
    CommonModule,
    ToastModule,
    TableModule,
    ButtonModule,
    ConfirmDialogModule,
    DatePipe
  ],
  templateUrl: './users-control.component.html',
  styleUrl: './users-control.component.scss',
  providers: [MessageService, ConfirmationService]
})
export class UsersControlComponent implements OnInit {
  private userService = inject(UserService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private router = inject(Router);

  users: User[] = [];
  isLoading = false;

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Falha ao carregar usuários.'
        });
      }
    });
  }

  addUser(): void {
    this.router.navigate(['user-control/user-management-new']);
  }

  editUser(userId: string): void {
    this.router.navigate(['user-control/user-management', userId]);
  }

  confirmDelete(userId: string): void {
    this.confirmationService.confirm({
      message: 'Tem certeza que deseja excluir este usuário?',
      header: 'Confirmação',
      icon: 'pi pi-exclamation-triangle',
      accept: () => this.deleteUser(userId)
    });
  }

  deleteUser(userId: string): void {
    this.userService.deleteUser(userId).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: 'Usuário excluído com sucesso.'
        });
        this.loadUsers();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Falha ao excluir usuário.'
        });
      }
    });
  }

  getRole(role: number): string {
    return RoleNumeric[role as RoleNumeric];
  }
}
