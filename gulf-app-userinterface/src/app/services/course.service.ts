// src/app/services/course.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface Course {
  courseId: number;
  name: string;
  location?: string;
  isPremium?: boolean;
  teeBoxes?: any[];
}

@Injectable({ providedIn: 'root' })
export class CourseService {
  private base = `${environment.baseUrl}/course`;
  private admin = `${environment.baseUrl}/courseadmin`;

  constructor(private http: HttpClient) {}

  getCourses(): Observable<Course[]> { return this.http.get<Course[]>(this.base); }
  getCourse(id: number): Observable<Course> { return this.http.get<Course>(`${this.base}/${id}`); }
  createCourse(data: Partial<Course>) { return this.http.post(this.admin, data); }
  updateCourse(id: number, data: Partial<Course>) { return this.http.put(`${this.admin}/${id}`, data); }
  deleteCourse(id: number) { return this.http.delete(`${this.admin}/${id}`); }
}
