import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { Specialty } from 'src/app/presentation/interfaces/speciality.model';
import { SpecialtyService } from 'src/app/core/services/speciality.service';

@Component({
  selector: 'app-specialty-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ButtonModule,
    CardModule,
    ToastModule
  ],
  templateUrl: './speciality-detail.component.html',
  styleUrls: ['./speciality-detail.component.scss'],
  providers: [MessageService]
})
export class SpecialtyDetailComponent implements OnInit {
  specialty?: Specialty;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private specialtyService: SpecialtyService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadSpecialty(id);
    }
  }

  loadSpecialty(id: string): void {
    this.loading = true;
    this.specialtyService.getSpecialtyById(id).subscribe({
      next: (specialty) => {
        this.specialty = specialty;
        this.loading = false;
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Failed to load specialty details'
        });
        this.loading = false;
      }
    });
  }
}