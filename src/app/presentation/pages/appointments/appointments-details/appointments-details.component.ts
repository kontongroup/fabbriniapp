import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { AppointmentService } from 'src/app/core/services/appointment.service';
import { Appointment, translateAppointmentStatus } from 'src/app/presentation/interfaces/appointment.model';

@Component({
  selector: 'app-appointments-details',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule],
  templateUrl: './appointments-details.component.html',
  styleUrl: './appointments-details.component.scss'
})
export class AppointmentsDetailsComponent {
  appointment?: Appointment;

  constructor(
    private route: ActivatedRoute,
    private appointmentService: AppointmentService,
    private router: Router
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.appointmentService.getAppointment(id).subscribe(app => {
        this.appointment = app;
      });
    }
  }

  getTranslatedStatus(appointment: Appointment): string {
    return translateAppointmentStatus(appointment.status as any);
  }
  goBack() {
    this.router.navigate(['/appointments']);
  }
  editAppointment() {
    if (this.appointment) {
      this.router.navigate(['/appointments/edit', this.appointment.id]);
    }
  }
}
