import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from "primeng/toast";
import { AppointmentService } from 'src/app/core/services/appointment.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { Appointment, AppointmentStatus, translateAppointmentStatus } from 'src/app/presentation/interfaces/appointment.model';
import { UserType } from 'src/app/presentation/interfaces/user.model';

@Component({
  selector: 'app-appointment-list',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    TagModule,
    RouterModule,
    ConfirmDialogModule,
    ToastModule
  ],
  templateUrl: './appointment-list.component.html',
  styleUrls: ['./appointment-list.component.scss'],
  providers: [ConfirmationService, MessageService]
})
export class AppointmentListComponent implements OnInit {
  private appointmentService = inject(AppointmentService);
  private authService = inject(AuthService);
  private confirmationService = inject(ConfirmationService);
  private messageService = inject(MessageService);
  private router = inject(Router);

  appointments: Appointment[] = [];
  isLoading = false;
  currentUserId: string = '';
  currentUserType: UserType = UserType.Patient;

  ngOnInit() {
    this.currentUserId = this.authService.getUserId(); // método que retorna o ID do usuário logado
    this.currentUserType = UserType[this.authService.getUserRole() as unknown as keyof typeof UserType]; // método que retorna o tipo de usuário
    this.loadAppointments();
  }

  loadAppointments() {
    this.isLoading = true;

    this.appointmentService.getAppointments().subscribe({
      next: (appointments) => {
        this.appointments = this.filterAppointmentsByUser(appointments);
        this.isLoading = false;
      },
      error: () => {
        this.showError('Falha ao carregar agendamentos');
        this.isLoading = false;
      }
    });
  }

  filterAppointmentsByUser(all: Appointment[]): Appointment[] {
    if (this.currentUserType === UserType.Doctor) {
      return all.filter(a => a.doctorId === this.currentUserId);
    }

    if (this.currentUserType === UserType.Patient) {
      return all.filter(a => a.patientId === this.currentUserId);
    }

    return all; // Admin ou outros
  }

  canDelete(appointment: Appointment): boolean {
    return this.currentUserType === UserType.Admin ||
      appointment.createdBy === this.currentUserId;
  }

  deleteAppointment(id: number) {
    this.confirmationService.confirm({
      message: 'Tem certeza que deseja excluir este agendamento?',
      header: 'Confirmação de exclusão',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.isLoading = true;
        this.appointmentService.deleteAppointment(id).subscribe({

          error: () => this.showError('Falha ao excluir agendamento'),
          complete: () => {
            this.showSuccess('Agendamento excluído com sucesso');
            this.appointments = [];
            this.loadAppointments();
            this.isLoading = false
          },
        });
      }
    });
  }

  getStatusSeverity(status: string) {
    switch (status) {
      case AppointmentStatus.Confirmed: return 'success';
      case AppointmentStatus.Cancelled: return 'danger';
      case AppointmentStatus.Completed: return 'info';
      default: return 'warning';
    }
  }

  joinVideoCall(appointmentId: string) {
    this.router.navigate(['rooms', appointmentId]);
  }

  private showSuccess(message: string) {
    this.messageService.add({
      severity: 'success',
      summary: 'Sucesso',
      detail: message
    });
  }

  private showError(message: string) {
    this.messageService.add({
      severity: 'error',
      summary: 'Erro',
      detail: message
    });
  }
  hasRole() {
    return this.currentUserType === UserType.Admin;
  }
  getTranslatedStatus(appointment: Appointment): string {
    return translateAppointmentStatus(appointment.status as any);
  }

}