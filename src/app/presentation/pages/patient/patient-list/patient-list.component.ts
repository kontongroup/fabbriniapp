import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Patient } from 'src/app/presentation/interfaces/patient.model';
import { PatientService } from 'src/app/core/services/patient.service';

@Component({
  selector: 'app-patient-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ButtonModule,
    TableModule,
    TagModule,
    ConfirmDialogModule,
    ToastModule
  ],
  templateUrl: './patient-list.component.html',
  styleUrls: ['./patient-list.component.scss'],
  providers: [ConfirmationService, MessageService]
})
export class PatientListComponent implements OnInit {
  patients: Patient[] = [];
  loading = false;

  constructor(
    private patientService: PatientService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading = true;
    this.patientService.getPatients().subscribe({
      next: (patients) => {
        this.patients = patients;
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load patients'
        });
        this.loading = false;
      }
    });
  }

  deletePatient(patient: Patient): void {
    this.confirmationService.confirm({
      message: `Deseja remover o paciente ${patient.fullName}?`,
      header: 'Confirmar Remoção',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',
      accept: () => {
        this.patientService.deletePatient(patient.id).subscribe({
          next: () => {
            this.patients = this.patients.filter(p => p.id !== patient.id);
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Patient deleted successfully'
            });
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to delete patient'
            });
          }
        });
      }
    });
  }

  getBloodTypeSeverity(bloodType?: string): 'success' | 'info' | 'warning' | 'danger' | 'contrast' {
    if (!bloodType) return 'contrast';
    return 'info'; // You can customize this based on blood type
  }
}