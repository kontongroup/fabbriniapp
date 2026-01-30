import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ToastModule } from 'primeng/toast';
import { SpecialtyService } from 'src/app/core/services/speciality.service';
import { Specialty, SpecialtyFormValue } from 'src/app/presentation/interfaces/speciality.model';

@Component({
  selector: 'app-specialty-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    InputTextareaModule,
    ToastModule
  ],
  templateUrl: './speciality-form.component.html',
  styleUrls: ['./speciality-form.component.scss'],
  providers: [MessageService]
})
export class SpecialtyFormComponent implements OnInit {
  @Input() specialty?: Specialty;
  @Output() submit = new EventEmitter<SpecialtyFormValue>();
  @Output() cancel = new EventEmitter<void>();

  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = false;
  specialtyId?: string;

  formData: SpecialtyFormValue = {
    name: '',
    description: ''
  };

  constructor(
    private specialtyService: SpecialtyService,
    private messageService: MessageService
  ) { }

  ngOnInit(): void {
    this.specialtyId = this.route.snapshot.paramMap.get('id') ?? undefined;

    if (this.specialtyId) {
      this.loading = true;
      this.specialtyService.getSpecialtyById(this.specialtyId).subscribe({
        next: (data) => {
          this.loading = false;
          this.specialty = data;
          this.formData = {
            name: data.name,
            description: data.description
          };
        },
        error: () => {
          this.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Especialidade não encontrada.'
          });
          this.router.navigate(['/especialidades']);
        }
      });
    } else if (this.specialty) {
      this.formData = {
        name: this.specialty.name,
        description: this.specialty.description
      };
    }
  }

  onSubmit(): void {
    if (!this.formData.name.trim()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: 'O nome da especialidade é obrigatório.'
      });
      return;
    }

    this.loading = true;

    const request$ = this.specialtyId
      ? this.specialtyService.updateSpecialty(Number(this.specialtyId), this.formData)
      : this.specialtyService.createSpecialty(this.formData);

    request$.subscribe({
      next: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: this.specialtyId
            ? 'Especialidade atualizada com sucesso!'
            : 'Especialidade criada com sucesso!'
        });
        this.router.navigate(['/especialidades']);
      },
      error: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Falha ao salvar especialidade.'
        });
      }
    });
  }

  onCancel(): void {
    this.cancel.emit();
    this.router.navigate(['/especialidades']);
  }
}
