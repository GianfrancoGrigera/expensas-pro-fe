import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import {
  ApiMessageResponse,
  LoginRequest,
  LoginResponse,
  RecuperarPasswordRequest,
  UserRole
} from '../models/auth.models';

const STORAGE_KEY = 'expensaspro_auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private readonly sessionSubject = new BehaviorSubject<LoginResponse | null>(
    this.loadSessionFromStorage()
  );

  readonly session$ = this.sessionSubject.asObservable();
  readonly isAuthenticated$ = this.session$.pipe(
    map(s => !!s && new Date(s.expiration).getTime() > Date.now())
  );
  readonly userRole$ = this.session$.pipe(map(s => s?.rol ?? null));
  readonly userName$ = this.session$.pipe(map(s => s?.nombreCompleto ?? ''));

  constructor(private http: HttpClient, private router: Router) {}

  get currentSession(): LoginResponse | null {
    return this.sessionSubject.value;
  }

  get userRole(): UserRole | null {
    return this.sessionSubject.value?.rol ?? null;
  }

  isAuthenticated(): boolean {
    const s = this.sessionSubject.value;
    return !!s && new Date(s.expiration).getTime() > Date.now();
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(response));
        this.sessionSubject.next(response);
      })
    );
  }

  recuperarPassword(payload: RecuperarPasswordRequest): Observable<ApiMessageResponse> {
    return this.http.post<ApiMessageResponse>(`${this.apiUrl}/recuperar-password`, payload);
  }

  logout(redirectToLogin = true): void {
    localStorage.removeItem(STORAGE_KEY);
    this.sessionSubject.next(null);
    if (redirectToLogin) {
      this.router.navigate(['/login']);
    }
  }

  getToken(): string | null {
    const s = this.sessionSubject.value;
    if (!s) return null;

    if (new Date(s.expiration).getTime() <= Date.now()) {
      this.logout(false);
      return null;
    }

    return s.token;
  }

  hasRole(roles: UserRole[]): boolean {
    const role = this.userRole;
    return role !== null && roles.includes(role);
  }

  private loadSessionFromStorage(): LoginResponse | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    try {
      const parsed = JSON.parse(raw) as LoginResponse;
      if (new Date(parsed.expiration).getTime() <= Date.now()) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return parsed;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }

  cambiarPassword(payload: { passwordActual: string; passwordNueva: string; confirmarPassword: string }) {
    return this.http.post<{ mensaje: string }>(`${this.apiUrl}/cambiar-password`, payload);
  }
}