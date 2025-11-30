// src/app/teeboxes/teeboxes.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { TeeBoxService, TeeBox } from '../services/teebox.service';
import { CourseService } from '../services/course.service';
import { HoleService, Hole } from '../services/hole.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-teeboxes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './tee-boxes.html'
})
export class TeeBoxesComponent implements OnInit {
  courseId = 0;
  courseName = '';
  teeBoxes: TeeBox[] = [];
  courses: any[] = []; // For selection mode
  newTee: Partial<TeeBox> = { name: '', color: '', rating: 0, slope: 0 };
  editTee: Partial<TeeBox> | null = null;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private teeBoxService: TeeBoxService,
    private courseService: CourseService,
    private holeService: HoleService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(pm => {
      const id = Number(pm.get('courseId'));
      if (!id) {
        // No course ID -> Load all courses for selection
        this.loadAllCourses();
        return;
      }
      this.courseId = id;
      this.loadCourseAndTees();
    });
  }

  loadCourseAndTees() {
    this.loading = true;
    this.courseService.getCourse(this.courseId).subscribe({
      next: (res) => {
        this.courseName = res.name;
        this.teeBoxes = res.teeBoxes || [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.toastr.error('Failed to load');
      }
    });
  }

  loadAllCourses() {
    this.loading = true;
    this.courseService.getCourses().subscribe({
      next: (res) => {
        this.courses = res;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.toastr.error('Failed to load courses');
      }
    });
  }

  selectCourse(c: any) {
    this.router.navigate(['/admin/tee-boxes', c.courseId]);
  }

  // Modal open/close for Add Tee Box
  openAddModal() {
    const el = document.getElementById('addTeeModal');
    if (el) new (window as any).bootstrap.Modal(el).show();
  }

  closeAddModal() {
    const el = document.getElementById('addTeeModal');
    if (!el) return;
    const modal = (window as any).bootstrap.Modal.getInstance(el);
    modal?.hide();
  }

  // Modal open/close for Edit Tee Box
  openEditModal(t: TeeBox) {
    this.editTee = { ...t };
    const el = document.getElementById('editTeeModal');
    if (el) new (window as any).bootstrap.Modal(el).show();
  }

  closeEditModal() {
    const el = document.getElementById('editTeeModal');
    if (!el) return;
    const modal = (window as any).bootstrap.Modal.getInstance(el);
    modal?.hide();
    this.editTee = null;
  }

saveAdd() {
  if (!this.newTee.name?.trim()) {
    this.toastr.warning('Enter tee name');
    return;
  }

  this.teeBoxService.addTeeBox(this.courseId, this.newTee).subscribe({
    next: (res: TeeBox) => {
      this.toastr.success('Tee box and 18 holes created successfully');
      this.newTee = { name: '', color: '', rating: 0, slope: 0 };
      this.loadCourseAndTees();
      this.closeAddModal();
    },
    error: () => this.toastr.error('Add failed')
  });
}


  saveEdit() {
    if (!this.editTee?.teeBoxId) return;
    this.teeBoxService.updateTeeBox(this.editTee.teeBoxId, this.editTee).subscribe({
      next: () => {
        this.toastr.success('Updated');
        this.closeEditModal();
        this.loadCourseAndTees();
      },
      error: () => this.toastr.error('Update failed')
    });
  }

  deleteTee(t: TeeBox) {
    if (!confirm('Delete tee box?')) return;
    this.teeBoxService.deleteTeeBox(t.teeBoxId).subscribe({
      next: () => {
        this.toastr.success('Deleted');
        this.loadCourseAndTees();
      },
      error: () => this.toastr.error('Delete failed')
    });
  }

  goToHoles(t: TeeBox) {
    this.router.navigate(['/admin/holes', t.teeBoxId]);
  }

  openScorecard(t: TeeBox) {
    this.router.navigate(['/scorecard', this.courseId, t.teeBoxId]);
  }
}
