import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private key = 'jwt';

  constructor(private http: HttpClient) {}

  login(email: string, password: string) {
    return this.http
      .post<{ accessToken: string }>(`${environment.apiUrl}/auth/login`, { email, password })
      .pipe(tap((res) => localStorage.setItem(this.key, res.accessToken)));
  }

  logout() {
    localStorage.removeItem(this.key);
  }

  get token() {
    return localStorage.getItem(this.key);
  }

  get isLoggedIn() {
    return !!this.token;
  }
}
