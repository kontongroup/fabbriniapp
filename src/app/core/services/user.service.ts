import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from 'src/app/presentation/interfaces/user.model';
import { environment } from 'src/environments/environment';

@Injectable({ providedIn: 'root' })
export class UserService {
    private apiUrl = `${environment.apiUrl}/users`;

    constructor(private http: HttpClient) { }

    getDoctors() {
        return this.http.get<User[]>(`${this.apiUrl.replace('/users', '')}/doctors`);
    }

    getPatients() {
        return this.http.get<User[]>(`${this.apiUrl.replace('/users', '')}/patients`);
    }

    getAppointment(id: number) {
        return this.http.get<User>(`${this.apiUrl}/appointments/${id}`);
    }
    getUser(id: string): Observable<User> {
        return this.http.get<User>(`${this.apiUrl}/${id}`);
    }
    getAllUsers(): Observable<User[]> {
        return this.http.get<User[]>(`${this.apiUrl}`);
    }

    createUser(arg0: Omit<User, "id">): Observable<User> {
        return this.http.post<User>(`${this.apiUrl}`, arg0);
    }
    updateUser(arg0: string, user: Partial<User>): Observable<User> {
        return this.http.put<User>(`${this.apiUrl}/${arg0}`, user);
    }
    deleteUser(userId: string): Observable<User> {
        return this.http.delete<User>(`${this.apiUrl}/${userId}`);
    }

}