import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HoleService, Hole } from '../services/hole.service';
import { TeeBoxService, TeeBox } from '../services/teebox.service';
import { CourseService, Course } from '../services/course.service';
import { ToastrService } from 'ngx-toastr';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-hole-editor',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './hole-editor.html'
})
export class HoleEditorComponent implements OnInit {
  teeBoxId = 0;
  holes: Hole[] = [];
  loading = false;
  teeName = '';
  courseId = 0;

  // Selection Mode
  courses: Course[] = [];
  teeBoxes: TeeBox[] = [];
  selectedCourseId = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private holeService: HoleService,
    private teeService: TeeBoxService,
    private courseService: CourseService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(pm => {
      const id = Number(pm.get('teeBoxId'));
      if (!id) {
        // No tee box ID -> Selection mode
        this.loadCourses();
        return;
      }
      this.teeBoxId = id;
      this.load();
      this.loadTeeMeta();
    });
  }

  loadCourses() {
    this.loading = true;
    this.courseService.getCourses().subscribe({
      next: (res) => { this.courses = res; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  selectCourse(c: Course) {
    this.selectedCourseId = c.courseId;
    this.loading = true;
    this.teeService.getByCourse(c.courseId).subscribe({
      next: (res) => { this.teeBoxes = res; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  selectTeeBox(t: TeeBox) {
    this.router.navigate(['/admin/holes', t.teeBoxId]);
  }

  private loadTeeMeta() {
    // optional: if you have a controller to fetch individual teebox by id, call it to get courseId
    // For now attempt to call getByCourse with courseId unknown is not possible — implement if you have endpoint.
    // Example (if you implement /courseadmin/teebox/{id}): this.teeService.getById(this.teeBoxId)...
  }

  load() {
    this.loading = true;
    this.holeService.getByTeeBox(this.teeBoxId).subscribe({
      next: (res) => {
        // ensure stable array, sorted and padded to 18 holes
        this.holes = Array.isArray(res) ? res.slice() : [];
        this.holes.sort((a, b) => a.holeNumber - b.holeNumber);

        for (let i = 1; i <= 18; i++) {
          if (!this.holes.find(x => x.holeNumber === i)) {
            this.holes.push({
              holeId: 0,
              teeBoxId: this.teeBoxId,
              holeNumber: i,
              par: 4,
              handicap: i,
              yardage: 0
            } as Hole);
          }
        }

        this.holes.sort((a, b) => a.holeNumber - b.holeNumber);
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load holes', err);
        this.toastr.error('Failed to load holes');
        this.loading = false;
      }
    });
  }

  saveAll() {
    const updateCalls = this.holes
      .filter(h => h.holeId > 0)
      .map(h => this.holeService.updateHole(h));

    // If you have createHole() method, create holes with holeId=0 here.

    if (updateCalls.length === 0) {
      this.toastr.info('No holes to update');
      return;
    }

    forkJoin(updateCalls).subscribe({
      next: () => {
        this.toastr.success('Holes updated');
        this.load();  // Reload holes instead of navigating away
      },
      error: () => {
        this.toastr.error('Failed to update holes');
      }
    });
  }


  cancel() {
    if (this.courseId) {
      this.router.navigate(['/admin/tee-boxes', this.courseId]);
    } else {
      this.router.navigate(['/admin/courses']);
    }
  }
}
