import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { DoctorService } from 'src/app/core/services/doctor.service';
import { SpecialtyService } from 'src/app/core/services/speciality.service';
import { Specialty } from 'src/app/presentation/interfaces/speciality.model';
import { User, UserType } from 'src/app/presentation/interfaces/user.model';

@Component({
  selector: 'app-doctor-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ButtonModule,
    TableModule,
    TagModule,
    ConfirmDialogModule,
    ToastModule,
    DropdownModule,
    FormsModule
  ],
  templateUrl: './doctor-list.component.html',
  styleUrls: ['./doctor-list.component.scss'],
  providers: [ConfirmationService, MessageService]
})
export class DoctorListComponent implements OnInit {
  doctors: User[] = [];
  filteredDoctors: User[] = [];
  specialties: Specialty[] = [];
  selectedSpecialtyId: string = '';
  loading = false;

  constructor(
    private doctorService: DoctorService,
    private specialtyService: SpecialtyService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) { }

  ngOnInit(): void {
    this.loadSpecialties();
    this.loadDoctors();
  }

  loadSpecialties(): void {
    this.specialtyService.getSpecialties().subscribe({
      next: (specialties) => {
        this.specialties = specialties;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Falha ao carregar especialidades.'
        });
      }
    });
  }

  loadDoctors(): void {
    this.loading = true;
    this.doctorService.getDoctors().subscribe({
      next: (doctors) => {
        this.doctors = doctors;
        this.filteredDoctors = doctors;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Falha ao carregar médicos.'
        });
      }
    });
  }

  filterBySpecialty(): void {
    if (!this.selectedSpecialtyId) {
      this.filteredDoctors = this.doctors;
    } else {
      this.filteredDoctors = this.doctors.filter(
        doctor => String(doctor.specialty?.id) === this.selectedSpecialtyId
      );
    }
  }

  exportCSV(table: any): void {
    table.exportCSV();
  }

  deleteDoctor(doctor: User): void {
    this.confirmationService.confirm({
      message: `Tem certeza que deseja excluir o médico ${doctor.fullName}?`,
      header: 'Confirmação de exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',
      accept: () => {
        this.doctorService.deleteDoctor(doctor.id).subscribe({
          next: () => {
            this.doctors = this.doctors.filter(d => d.id !== doctor.id);
            this.filterBySpecialty();
            this.messageService.add({
              severity: 'success',
              summary: 'Sucesso',
              detail: 'Médico excluído com sucesso.'
            });
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Erro',
              detail: 'Falha ao excluir médico.'
            });
          }
        });
      }
    });
  }

  getUserTypeSeverity(userType: UserType): 'success' | 'info' | 'warning' | 'danger' {
    switch (userType) {
      case UserType.Doctor: return 'success';
      case UserType.Patient: return 'info';
      case UserType.Admin: return 'warning';
      default: return 'danger';
    }
  }
}
