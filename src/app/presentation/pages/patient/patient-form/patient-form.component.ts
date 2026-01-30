import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DropdownModule } from 'primeng/dropdown';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { Patient, PatientFormValue } from 'src/app/presentation/interfaces/patient.model';
import { PatientService } from 'src/app/core/services/patient.service';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    ButtonModule,
    CalendarModule,
    InputTextModule,
    InputTextareaModule,
    ToastModule,
    DropdownModule,
    NgxMaskDirective,
    NgxMaskPipe
  ],
  templateUrl: './patient-form.component.html',
  styleUrls: ['./patient-form.component.scss'],
  providers: [
    MessageService,
    provideNgxMask()
  ]
})
export class PatientFormComponent implements OnInit {
  @Input() patient?: Patient;
  @Output() cancel = new EventEmitter<void>();

  loading = false;
  ptBR: any;
  minDate = new Date(1900, 0, 1);
  maxDate = new Date();
  bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  formData: PatientFormValue = {
    fullName: '',
    email: '',
    cpf: '',
    phoneNumber: '',
    emergencyContact: '',
    dateOfBirth: undefined,
    address: '',
    profilePicture: '',
    bloodType: '',
    allergies: '',
    medicalHistory: '',
    insuranceNumber: ''
  };

  constructor(
    private patientService: PatientService,
    private messageService: MessageService,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.ptBR = {
      firstDayOfWeek: 0,
      dayNames: ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'],
      dayNamesShort: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'],
      dayNamesMin: ['Do', 'Se', 'Te', 'Qa', 'Qi', 'Sx', 'Sa'],
      monthNames: [
        'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
        'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
      ],
      monthNamesShort: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
      today: 'Hoje',
      clear: 'Limpar',
      dateFormat: 'dd/mm/yy'
    };

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loading = true;
      this.patientService.getPatientById(id).subscribe({
        next: (patient) => {
          this.loading = false;
          this.patient = patient;
          this.formData = {
            fullName: patient.fullName,
            email: patient.email,
            cpf: patient.cpf || '',
            phoneNumber: patient.phoneNumber,
            emergencyContact: patient.emergencyContact,
            dateOfBirth: patient.dateOfBirth ? new Date(patient.dateOfBirth) : undefined,
            address: patient.address,
            profilePicture: patient.profilePicture,
            bloodType: patient.bloodType,
            allergies: patient.allergies,
            medicalHistory: patient.medicalHistory,
            insuranceNumber: patient.insuranceNumber
          };
        },
        error: () => {
          this.loading = false;
          this.messageService.add({
            severity: 'error',
            summary: 'Erro',
            detail: 'Paciente não encontrado.'
          });
        }
      });
    }
  }

  onSubmit(form: NgForm): void {
    if (form.invalid || !this.isValidEmail(this.formData.email) || !this.isValidCPF(this.formData.cpf)) {
      this.messageService.add({
        severity: 'error',
        summary: 'Erro',
        detail: 'Preencha os campos obrigatórios corretamente.'
      });
      return;
    }

    const formValue = {
      ...this.formData,
      dateOfBirth: this.formData.dateOfBirth instanceof Date
        ? this.formData.dateOfBirth.toISOString().split('T')[0]
        : this.formData.dateOfBirth
    };

    this.loading = true;

    const request$ = this.patient
      ? this.patientService.updatePatient(this.patient.id, formValue)
      : this.patientService.createPatient(formValue);

    request$.subscribe({
      next: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Sucesso',
          detail: this.patient ? 'Paciente atualizado com sucesso!' : 'Paciente criado com sucesso!'
        });
        form.resetForm();
      },
      error: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Erro',
          detail: 'Falha ao salvar paciente.'
        });
      }
    });
  }

  onCancel(): void {
    this.cancel.emit();
  }

  isValidEmail(email: string): boolean {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
    return emailPattern.test(email);
  }

  isValidCPF(cpf: string): boolean {
    cpf = cpf.replace(/[^\d]+/g, '');
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

    let soma = 0;
    for (let i = 0; i < 9; i++) soma += parseInt(cpf.charAt(i)) * (10 - i);
    let resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(cpf.charAt(9))) return false;

    soma = 0;
    for (let i = 0; i < 10; i++) soma += parseInt(cpf.charAt(i)) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    return resto === parseInt(cpf.charAt(10));
  }
}
