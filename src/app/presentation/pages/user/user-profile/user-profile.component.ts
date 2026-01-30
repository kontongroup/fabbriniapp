import { Component, OnInit, inject } from '@angular/core';

import { ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import { AvatarModule } from 'primeng/avatar';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DatePipe } from '@angular/common';
import { UserService } from 'src/app/core/services/user.service';
import { User } from 'src/app/presentation/interfaces/user.model';

type SeverityType = 'success' | 'secondary' | 'info' | 'warning' | 'danger' | 'contrast';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [
    ButtonModule,
    CardModule,
    TagModule,
    DividerModule,
    AvatarModule,
    ProgressSpinnerModule
],
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.scss'],
  providers: [DatePipe]
})
export class UserProfileComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private userService = inject(UserService);
  private datePipe = inject(DatePipe);

  user: User | null = null;
  loading = true;

  ngOnInit(): void {
    const userId = this.route.snapshot.paramMap.get('id');
    if (userId) {
      this.loadUserProfile(userId);
    }
  }

  loadUserProfile(id: string): void {
    this.loading = true;
    this.userService.getUser(id).subscribe({
      next: (user) => {
        this.user = user;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  formatDate(date: Date | null): string {
    return date ? this.datePipe.transform(date, 'mediumDate') || '' : 'Not specified';
  }

  getUserTypeSeverity(userType: string): SeverityType {
    switch (userType) {
      case 'Doctor': return 'success';
      case 'Admin': return 'warning';
      case 'Patient': return 'info';
      default: return 'secondary';
    }
  }
}