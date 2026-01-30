import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { SpecialtyService } from 'src/app/core/services/speciality.service';
import { Specialty } from 'src/app/presentation/interfaces/speciality.model';
@Component({
  selector: 'app-specialty-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ButtonModule,
    TableModule,
    ConfirmDialogModule,
    ToastModule
  ],
  templateUrl: './speciality-list.component.html',
  styleUrls: ['./speciality-list.component.scss'],
  providers: [ConfirmationService, MessageService]
})
export class SpecialtyListComponent implements OnInit {
  specialties: Specialty[] = [];
  loading = false;

  constructor(
    private specialtyService: SpecialtyService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadSpecialties();
  }

  loadSpecialties(): void {
    this.loading = true;
    this.specialtyService.getSpecialties().subscribe({
      next: (specialties) => {
        this.specialties = specialties;
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load specialties'
        });
        this.loading = false;
      }
    });
  }

  deleteSpecialty(specialty: Specialty): void {
    this.confirmationService.confirm({
      message: `Deseja deletar a especialidade ${specialty.name}?`,
      header: 'Confirmaar exclusão',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sim',
      rejectLabel: 'Não',
      accept: () => {
        this.specialtyService.deleteSpecialty(specialty.id).subscribe({
          next: () => {
            this.specialties = this.specialties.filter(s => s.id !== specialty.id);
            this.messageService.add({
              severity: 'success',
              summary: 'Success',
              detail: 'Removido com sucesso'
            });
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Failed to delete specialty'
            });
          }
        });
      }
    });
  }
}