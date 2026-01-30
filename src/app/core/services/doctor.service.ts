import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from 'src/app/presentation/interfaces/user.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DoctorService {
  private apiUrl = `${environment.apiUrl}/doctors`;

  constructor(private http: HttpClient) { }

  getDoctors(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}`);
  }

  getDoctorById(id: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/${id}`);
  }

  createDoctor(doctor: any): Observable<User> {
    // Ensure UserType is set to Doctor
    doctor.userType = 'Doctor';
    return this.http.post<User>(`${environment.apiUrl}/users`, doctor);
  }

  updateDoctor(id: string, doctor: any): Observable<User> {
    return this.http.put<User>(`${environment.apiUrl}/users/${id}`, doctor);
  }

  deleteDoctor(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getSpecialties(): Observable<any[]> {
    // Assuming you have a specialties endpoint
    return this.http.get<any[]>(`${environment.apiUrl}/specialties`);
  }
}