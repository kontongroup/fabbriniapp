import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Appointment } from 'src/app/presentation/interfaces/appointment.model';
import { environment } from 'src/environments/environment';
import { Observable, throwError, timer } from 'rxjs';
import { catchError, shareReplay, switchMap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
    private apiUrl = `${environment.apiUrl}/appointments`;
    private cache = new Map<string, { expiresAt: number; data: Observable<Appointment[]> }>();
    private CACHE_DURATION_MS = 60 * 60 * 1000;

    constructor(private http: HttpClient) { }


    getAppointments(): Observable<Appointment[]> {
        return this.http.get<Appointment[]>(this.apiUrl).pipe(
            catchError(this.handleError('getAppointments'))
        );
    }

    getAppointmentsByDoctor(doctorId: string): Observable<Appointment[]> {
        const cacheKey = `doctor-${doctorId}`;
        const cached = this.cache.get(cacheKey);

        if (cached && cached.expiresAt > Date.now()) {
            return cached.data;
        }

        const request$ = this.http.get<Appointment[]>(`${this.apiUrl}/doctor/${doctorId}`).pipe(
            shareReplay(1),
            catchError(this.handleError(`getAppointmentsByDoctor (doctorId: ${doctorId})`))
        );

        this.cache.set(cacheKey, {
            expiresAt: Date.now() + this.CACHE_DURATION_MS,
            data: request$
        });


        timer(this.CACHE_DURATION_MS).subscribe(() => {
            this.cache.delete(cacheKey);
        });

        return request$;
    }


    getAppointmentsByPatient(patientId: string): Observable<Appointment[]> {
        const cacheKey = `patient-${patientId}`;
        const cached = this.cache.get(cacheKey);

        if (cached && cached.expiresAt > Date.now()) {
            return cached.data;
        }

        const request$ = this.http.get<Appointment[]>(`${this.apiUrl}/patient/${patientId}`).pipe(
            shareReplay(1),
            catchError(this.handleError(`getAppointmentsByPatient (patientId: ${patientId})`))
        );

        this.cache.set(cacheKey, {
            expiresAt: Date.now() + this.CACHE_DURATION_MS,
            data: request$
        });


        timer(this.CACHE_DURATION_MS).subscribe(() => {
            this.cache.delete(cacheKey);
        });

        return request$;
    }


    private clearCacheForUser(userId: string, userType: 'doctor' | 'patient'): void {
        const cacheKey = `${userType}-${userId}`;
        this.cache.delete(cacheKey);
    }

    createAppointment(appointment: Omit<Appointment, 'id'>): Observable<Appointment> {
        return this.http.post<Appointment>(this.apiUrl, appointment).pipe(
            catchError(this.handleError('createAppointment')),
            switchMap(createdAppointment => {

                this.clearCacheForUser(createdAppointment.doctorId, 'doctor');
                this.clearCacheForUser(createdAppointment.patientId, 'patient');
                return [createdAppointment];
            })
        );
    }

    updateAppointment(id: string, appointment: Partial<Appointment>): Observable<Appointment> {
        return this.http.put<Appointment>(`${this.apiUrl}/${id}`, appointment).pipe(
            catchError(this.handleError('updateAppointment')),
            switchMap(updatedAppointment => {

                this.clearCacheForUser(updatedAppointment.doctorId, 'doctor');
                this.clearCacheForUser(updatedAppointment.patientId, 'patient');
                return [updatedAppointment];
            })
        );
    }

    deleteAppointment(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
            catchError(this.handleError('deleteAppointment')),
            switchMap(() => {
                this.cache.clear();
                return [];
            })
        );
    }

    getAppointment(id: string): Observable<Appointment> {
        return this.http.get<Appointment>(`${this.apiUrl}/${id}`).pipe(
            catchError(this.handleError('getAppointment'))
        );
    }


    private handleError(operation = 'operation') {
        return (error: any): Observable<never> => {
            console.error(`${operation} failed:`, error);

            return throwError(() => new Error(
                error.error?.detail || 'Something bad happened; please try again later.'
            ));
        };
    }
}