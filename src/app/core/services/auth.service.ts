import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { IAuthResponse } from 'src/app/presentation/pages/auth/interfaces/IAuthResponse';
import { ILogin } from 'src/app/presentation/pages/auth/interfaces/ILogin';
import { IRegister } from 'src/app/presentation/pages/auth/interfaces/IRegister';
import { IUserProfile } from 'src/app/presentation/pages/auth/interfaces/IUserProfile';
import { Role } from 'src/app/presentation/pages/auth/interfaces/RoleEnum';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private readonly _router = inject(Router);
  private readonly _http = inject(HttpClient);
  private readonly _apiUrl = `${environment.apiUrl}/Account`;

  constructor() { }

  public login(credentials: ILogin): Observable<IAuthResponse> {
    return this._http.post<IAuthResponse>(`${this._apiUrl}/login`, credentials).pipe(
      tap(response => {
        if (response.token) {
          this.saveToken(response.token);
        }
      })
    );
  }

  public register(userData: IRegister, useSaveToken = true): Observable<IAuthResponse> {
    return this._http.post<IAuthResponse>(`${this._apiUrl}/register`, userData).pipe(
      tap(response => {
        if (useSaveToken && response.token) {
          this.saveToken(response.token);
        }
      })
    );
  }
  getUserId(): string {
    return this.getUserIdByToken() || '';
  }

  public forgotPassword(email: string): Observable<any> {
    return this._http.post(`${this._apiUrl}/forgot-password`, { email });
  }

  public getProfile(): Observable<IUserProfile> {
    return this._http.get<IUserProfile>(`${this._apiUrl}/profile`);
  }

  public logout() {
    localStorage.removeItem('token');
    this._router.navigate(['/auth/login']);
  }

  public isAuthenticated(): boolean {
    return !!localStorage.getItem('token');
  }
  public getToken(): string {
    return localStorage.getItem('token');
  }

  private saveToken(token: string): void {
    localStorage.setItem('token', token);
  }
  getUserRole(): Role | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const role = payload.role;
      return role as Role;
    } catch {
      return null;
    }
  }
  getUserIdByToken(): string | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const role = payload.nameid;
      return role;
    } catch {
      return null;
    }
  }

  hasRole(allowedRoles: Role[]): boolean {
    const userRole = this.getUserRole();
    return userRole !== null && allowedRoles.includes(userRole);
  }
  changePassword(payload: { currentPassword: string; newPassword: string }) {
    return this._http.post(`${this._apiUrl}/change-password`, payload);
  }
}
