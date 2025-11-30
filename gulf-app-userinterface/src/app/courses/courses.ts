// src/app/courses/courses.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CourseService, Course } from '../services/course.service';
import { HttpClientModule } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HttpClientModule],
  templateUrl: './courses.html'
})
export class CoursesComponent implements OnInit {
  courses: Course[] = [];
  loading = false;
  selectedCourse: Partial<Course> = {};
  isEditMode = false;

  constructor(
    private service: CourseService,
    private router: Router,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void { this.load(); }

  load() {
    this.loading = true;
    this.service.getCourses().subscribe({
      next: (res) => { this.courses = res || []; this.loading = false; },
      error: () => { this.loading = false; this.toastr.error('Failed to load courses'); }
    });
  }

  openModal(course?: Course) {
    this.isEditMode = !!course;
    this.selectedCourse = course ? { ...course } : { name: '', location: '', isPremium: false };

    const modalEl = document.getElementById('courseModal');
    if (modalEl) new (window as any).bootstrap.Modal(modalEl).show();
  }

  closeModal() {
    const modalEl = document.getElementById('courseModal');
    if (modalEl) {
      const modal = (window as any).bootstrap.Modal.getInstance(modalEl);
      modal.hide();
    }
    this.selectedCourse = {};
  }

  save() {
    if (!this.selectedCourse.name) {
      this.toastr.warning('Please enter course name');
      return;
    }

    const obs = this.isEditMode
      ? this.service.updateCourse(this.selectedCourse.courseId!, this.selectedCourse)
      : this.service.createCourse(this.selectedCourse);

    obs.subscribe({
      next: (res: any) => {
        this.toastr.success(this.isEditMode ? 'Updated' : 'Created');
        this.closeModal();

        if (!this.isEditMode && res && res.courseId) {
          this.router.navigate(['/admin/tee-boxes', res.courseId]);
        } else {
          this.load();
        }
      },
      error: () => this.toastr.error('Operation failed')
    });
  }

  manageTees(course: Course) {
    this.router.navigate(['/admin/tee-boxes', course.courseId]);
  }

  deleteCourse(id: number) {
    if (!confirm('Delete course?')) return;
    this.service.deleteCourse(id).subscribe({
      next: () => { this.toastr.success('Deleted'); this.load(); },
      error: () => this.toastr.error('Delete failed')
    });
  }
}
