import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Patient, PatientFormValue } from '../../presentation/interfaces/patient.model';

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  private apiUrlPatients = `${environment.apiUrl}/patients`;

  constructor(private http: HttpClient) { }

  getPatients(): Observable<Patient[]> {
    return this.http.get<Patient[]>(`${this.apiUrlPatients}`);
  }

  getPatientById(id: string): Observable<Patient> {
    return this.http.get<Patient>(`${this.apiUrlPatients}/${id}`);
  }

  createPatient(patient: PatientFormValue): Observable<Patient> {
    const payload = { ...patient, userType: 'Patient' };
    return this.http.post<Patient>(`${environment.apiUrl}/users`, payload);
  }

  updatePatient(id: string, patient: PatientFormValue): Observable<Patient> {
    return this.http.put<Patient>(`${this.apiUrlPatients}/${id}`, patient);
  }

  deletePatient(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrlPatients}/${id}`);
  }
}