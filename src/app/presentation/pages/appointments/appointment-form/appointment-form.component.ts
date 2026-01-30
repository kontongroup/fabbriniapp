import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';

import { InputTextareaModule } from 'primeng/inputtextarea';
import { AppointmentService } from 'src/app/core/services/appointment.service';
import { UserService } from 'src/app/core/services/user.service';
import { Appointment, AppointmentStatus } from 'src/app/presentation/interfaces/appointment.model';

@Component({
  selector: 'app-appointment-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CalendarModule,
    DropdownModule,
    InputTextModule,
    ButtonModule,
    InputTextareaModule,
    ToastModule,
    ConfirmDialogModule
  ],
  templateUrl: './appointment-form.component.html',
  styleUrls: ['./appointment-form.component.scss'],
  providers: [MessageService, ConfirmationService]
})
export class AppointmentFormComponent {
  private route = inject(ActivatedRoute);
  public router = inject(Router);
  private appointmentService = inject(AppointmentService);
  private userService = inject(UserService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  appointment: Partial<Appointment> = {
    status: AppointmentStatus.Scheduled,
    durationMinutes: 30
  };

  doctors: any[] = [];
  patients: any[] = [];
  statuses = [
    { label: 'Agendado', value: 'Scheduled' },
    { label: 'Confirmado', value: 'Confirmed' },
    { label: 'Em andamento', value: 'InProgress' },
    { label: 'Concluído', value: 'Completed' },
    { label: 'Cancelado', value: 'Cancelled' },
    { label: 'Não compareceu', value: 'NoShow' }
  ];

  isEdit = false;
  minDate: Date = new Date();

  ngOnInit() {
    this.loadDoctorsAndPatients();

    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'new') {
      this.isEdit = true;
      this.loadAppointment(id);
    }
  }

  loadAppointment(id: string) {
    this.appointmentService.getAppointment(id).subscribe({
      next: (appointment) => {
        this.appointment = {
          ...appointment,
          appointmentDateTime: appointment.appointmentDateTime
            ? new Date(appointment.appointmentDateTime).toISOString()
            : undefined
        };
      },
      error: () => this.showError('Falha ao carregar agendamento.')
    });
  }

  loadDoctorsAndPatients() {
    this.userService.getDoctors().subscribe({
      next: (doctors) => this.doctors = doctors,
      error: () => this.showError('Falha ao carregar médicos.')
    });

    this.userService.getPatients().subscribe({
      next: (patients) => this.patients = patients,
      error: () => this.showError('Falha ao carregar pacientes.')
    });
  }

  onSubmit() {
    this.appointment.doctorId = String(this.appointment.doctorId);
    this.appointment.patientId = String(this.appointment.patientId);
    const { title, doctorId, patientId, appointmentDateTime, durationMinutes, status } = this.appointment;

    if (!title || !doctorId || !patientId || !appointmentDateTime || !durationMinutes || !status) {
      this.showError('Preencha todos os campos obrigatórios.');
      return;
    }

    const appointmentDate = (appointmentDateTime as any) instanceof Date
      ? appointmentDateTime
      : new Date(appointmentDateTime);

    if (appointmentDate < new Date()) {
      this.showError('Não é possível agendar para um horário passado.');
      return;
    }

    this.confirmationService.confirm({
      message: this.isEdit ? 'Deseja atualizar este agendamento?' : 'Deseja criar este agendamento?',
      header: 'Confirmação',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        const payload = {
          ...this.appointment,
          appointmentDateTime: new Date(appointmentDateTime!).toISOString()
        };

        const request$ = this.isEdit
          ? this.appointmentService.updateAppointment(this.appointment.id!, payload)
          : this.appointmentService.createAppointment(payload as Omit<Appointment, 'id'>);

        request$.subscribe({
          next: () => {
            this.showSuccess(this.isEdit ? 'Agendamento atualizado com sucesso.' : 'Agendamento criado com sucesso.');
            this.router.navigate(['/appointments']);
          },
          error: (error) => {
            if (error) {
              this.showError(error);
              return;
            }
            this.showError('Falha ao salvar agendamento.')
          }
        });
      }
    });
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
}
