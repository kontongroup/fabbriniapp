import { CommonModule } from '@angular/common';
import { Component, EventEmitter, OnInit, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ToastModule } from 'primeng/toast';
import { DoctorService } from 'src/app/core/services/doctor.service';
import { DoctorFormValue, Specialty, User, UserType } from 'src/app/presentation/interfaces/user.model';

@Component({
  selector: 'app-doctor-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ButtonModule,
    CalendarModule,
    DropdownModule,
    InputTextModule,
    InputTextareaModule,
    ToastModule,
    NgxMaskDirective,
    NgxMaskPipe
  ],
  templateUrl: './doctor-form.component.html',
  styleUrls: ['./doctor-form.component.scss'],
  providers: [MessageService, provideNgxMask()]
})
export class DoctorFormComponent implements OnInit {
  @Output() cancel = new EventEmitter<void>();

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private doctorService = inject(DoctorService);
  private messageService = inject(MessageService);

  specialties: Specialty[] = [];
  loading = false;
  doctorId?: string;

  minDate = new Date(1900, 0, 1);
  maxDate = new Date();
  bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  formData: DoctorFormValue = {
    fullName: '',
    email: '',
    crm: '',
    specialtyId: 0,
    cpf: ''
  };

  ngOnInit(): void {
    this.doctorId = this.route.snapshot.paramMap.get('id') ?? undefined;
    this.loadSpecialties();

    if (this.doctorId) {
      this.loading = true;
      this.doctorService.getDoctorById(this.doctorId).subscribe({
        next: (doctor: User) => {
          this.loading = false;
          this.formData = {
            fullName: doctor.fullName,
            email: doctor.email,
            phoneNumber: doctor.phoneNumber,
            dateOfBirth: doctor.dateOfBirth ? new Date(doctor.dateOfBirth) : undefined,
            address: doctor.address,
            profilePicture: doctor.profilePicture,
            licenseNumber: doctor.licenseNumber,
            specialtyId: doctor.specialtyId,
            bloodType: doctor.bloodType,
            allergies: doctor.allergies,
            medicalHistory: doctor.medicalHistory,
            crm: doctor.crm,
            cpf: doctor.cpf
          };
        },
        error: () => {
          this.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Médico não encontrado.'
          });
          this.router.navigate(['/doctors']);
        }
      });
    }
  }

  loadSpecialties(): void {
    this.doctorService.getSpecialties().subscribe({
      next: (specialties) => this.specialties = specialties,
      error: () => this.messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: 'Falha ao carregar especialidades.'
      })
    });
  }

  onSubmit(): void {
    const { fullName, email, crm, specialtyId, cpf } = this.formData;

    if (!fullName?.trim() || !email?.trim() || !crm?.trim() || !specialtyId || !cpf?.trim()) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: 'Preencha todos os campos obrigatórios.'
      });
      return;
    }

    this.loading = true;

    const formValue: DoctorFormValue = {
      ...this.formData,
      dateOfBirth: this.formData.dateOfBirth instanceof Date
        ? this.formData.dateOfBirth.toISOString().split('T')[0]
        : this.formData.dateOfBirth,
        userType: UserType.Doctor,
    };

    const request$ = this.doctorId
      ? this.doctorService.updateDoctor(this.doctorId, formValue)
      : this.doctorService.createDoctor(formValue);

    request$.subscribe({
      next: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: this.doctorId
            ? 'Médico atualizado com sucesso!'
            : 'Médico cadastrado com sucesso!'
        });
        this.router.navigate(['/doctors']);
      },
      error: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Falha ao salvar os dados do médico.'
        });
      }
    });
  }

  onCancel(): void {
    this.cancel.emit();
    this.router.navigate(['/doctors']);
  }
}
