import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export type Task = {
  id: string;
  title: string;
  description?: string;
  category: string;
  status: string;
  order: number;
};

@Injectable({ providedIn: 'root' })
export class TasksService {
  constructor(private http: HttpClient) {}

  list() {
    return this.http.get<Task[]>(`${environment.apiUrl}/tasks`);
  }

  create(body: Partial<Task>) {
    return this.http.post<Task>(`${environment.apiUrl}/tasks`, body);
  }

  update(id: string, body: Partial<Task>) {
    return this.http.put<Task>(`${environment.apiUrl}/tasks/${id}`, body);
  }

  remove(id: string) {
    return this.http.delete(`${environment.apiUrl}/tasks/${id}`);
  }
}
