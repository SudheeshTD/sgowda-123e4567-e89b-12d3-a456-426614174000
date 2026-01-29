import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="max-width: 360px; margin: 40px auto;">
      <h2>Login</h2>

      <div style="margin-top: 12px;">
        <label>Email</label>
        <input style="width:100%; padding:8px;" [(ngModel)]="email" />
      </div>

      <div style="margin-top: 12px;">
        <label>Password</label>
        <input style="width:100%; padding:8px;" type="password" [(ngModel)]="password" />
      </div>

      <button style="margin-top: 16px; padding:10px; width:100%;" (click)="onLogin()">
        Login
      </button>

      <p *ngIf="error" style="color:red; margin-top: 12px;">{{ error }}</p>

      <p style="margin-top: 12px; font-size: 12px;">
        Test users:
        <br/>owner@example.com / password123
        <br/>admin@example.com / password123
        <br/>viewer@example.com / password123
      </p>
    </div>
  `,
})
export class LoginComponent {
  email = 'owner@example.com';
  password = 'password123';
  error = '';

  constructor(private auth: AuthService, private router: Router) {}

  onLogin() {
    this.error = '';
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigateByUrl('/tasks'),
      error: () => (this.error = 'Login failed'),
    });
  }
}
