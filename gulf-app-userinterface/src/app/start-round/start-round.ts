import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CourseService, Course } from '../services/course.service';

@Component({
    selector: 'app-start-round',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './start-round.html'
})
export class StartRoundComponent implements OnInit {
    courses: Course[] = [];
    selectedCourse: Course | null = null;
    selectedTeeBox: any | null = null;
    loading = false;

    constructor(
        private courseService: CourseService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadCourses();
    }

    loadCourses() {
        this.loading = true;
        this.courseService.getCourses().subscribe({
            next: (res) => {
                this.courses = res;
                this.loading = false;
            },
            error: () => {
                console.error('Failed to load courses');
                this.loading = false;
            }
        });
    }

    selectCourse(course: Course) {
        this.selectedCourse = course;
        this.selectedTeeBox = null;
        // Open modal programmatically or let the template handle it via data-bs-toggle
        // For better control, we can use a ViewChild or just rely on Bootstrap's JS if we were using it,
        // but since we might not have direct access to Bootstrap JS instance here easily without imports,
        // we'll rely on the template to show the modal, but we need to ensure the data is set.

        // However, to be cleaner, let's assume we'll use a simple *ngIf based modal or standard bootstrap classes.
        // Let's try to use standard Bootstrap modal classes in HTML and trigger it.
        // For now, just setting the selectedCourse is enough if the modal is bound to it.
    }

    startRound() {
        if (!this.selectedCourse || !this.selectedTeeBox) return;

        this.router.navigate(['/scorecard', {
            courseId: this.selectedCourse.courseId,
            teeBoxId: this.selectedTeeBox.teeBoxId
        }]);
    }

    cancel() {
        this.router.navigate(['/dashboard']);
    }

    closeModal() {
        this.selectedCourse = null;
        this.selectedTeeBox = null;
    }
}
