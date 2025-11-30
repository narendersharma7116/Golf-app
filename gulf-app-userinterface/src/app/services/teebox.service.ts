// src/app/services/teebox.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Course } from './course.service'; 

export interface TeeBox {
  teeBoxId: number;
  courseId: number;
  name: string;
  color?: string;
  rating?: number;
  slope?: number;
  holes?: any[];
}

@Injectable({ providedIn: 'root' })
export class TeeBoxService {
  private admin = `${environment.baseUrl}/courseadmin`;
  private course = `${environment.baseUrl}/course`;

  constructor(private http: HttpClient) {}

  addTeeBox(courseId: number, data: Partial<TeeBox>) {
    return this.http.post<TeeBox>(`${this.admin}/${courseId}/teebox`, data);
  }

  updateTeeBox(id: number, data: Partial<TeeBox>) {
    return this.http.put<TeeBox>(`${this.admin}/teebox/${id}`, data);
  }

  deleteTeeBox(id: number) {
    return this.http.delete(`${this.admin}/teebox/${id}`);
  }

  // Get TeeBoxes by Course by fetching the course with included TeeBoxes
  getByCourse(courseId: number): Observable<TeeBox[]> {
    return this.http.get<Course>(`${this.course}/${courseId}`)
      .pipe(
        map(course => course.teeBoxes || [])
      );
  }
}

