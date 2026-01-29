import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TasksService, Task } from '../../services/tasks.service';
import { AuthService } from '../../services/auth.service';


@Component({

  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="max-width: 760px; margin: 30px auto;">
      <div style="display:flex; justify-content: space-between; align-items:center;">
        <h2>Tasks</h2>
        <button (click)="logout()">Logout</button>
      </div>

      <div style="border:1px solid #ddd; padding: 12px; margin-top: 12px;">
        <h3>Create Task</h3>

        <div style="display:grid; gap:10px; grid-template-columns: 1fr 1fr;">
          <input placeholder="Title" [(ngModel)]="form.title" />
          <input placeholder="Category (Work/Personal)" [(ngModel)]="form.category" />
          <input placeholder="Status (Todo/Doing/Done)" [(ngModel)]="form.status" />
          <input placeholder="Order (0..)" type="number" [(ngModel)]="form.order" />
        </div>

        <textarea style="width:100%; margin-top:10px;" placeholder="Description" [(ngModel)]="form.description"></textarea>

        <button style="margin-top:10px;" (click)="create()">Create</button>

        <p *ngIf="error" style="color:red; margin-top: 10px;">{{ error }}</p>
      </div>

      <h3 style="margin-top: 20px;">Your Tasks</h3>

      <div *ngIf="tasks.length === 0" style="color:#666;">No tasks yet.</div>

      <div *ngFor="let t of tasks" style="border:1px solid #ddd; padding: 10px; margin-top: 10px;">
        <div style="display:flex; justify-content: space-between;">
          <strong>{{ t.title }}</strong>
          <button (click)="remove(t.id)">Delete</button>
        </div>
        <div style="font-size: 12px; color:#666;">
          {{ t.category }} • {{ t.status }} • order: {{ t.order }}
        </div>
        <div style="margin-top: 6px;">{{ t.description }}</div>
      </div>
    </div>
  `,
})
export class TasksComponent implements OnInit {
  tasks: Task[] = [];
  error = '';

  form: Partial<Task> = {
    title: '',
    description: '',
    category: 'Work',
    status: 'Todo',
    order: 0,
  };

  constructor(
    private tasksService: TasksService,
    private auth: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.error = '';
    this.tasksService.list().subscribe({
      next: (res) => (this.tasks = res),
      error: () => (this.error = 'Failed to load tasks (maybe not authorized)'),
    });
  }

  create() {
    this.error = '';
    this.tasksService.create(this.form).subscribe({
      next: () => {
        this.form.title = '';
        this.form.description = '';
        this.load();
      },
      error: (e) => (this.error = e?.error?.message ?? 'Create failed'),
    });
  }

  remove(id: string) {
    this.tasksService.remove(id).subscribe({
      next: () => this.load(),
      error: (e) => (this.error = e?.error?.message ?? 'Delete failed'),
    });
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
