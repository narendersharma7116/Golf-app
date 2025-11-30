import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HoleService, Hole } from '../services/hole.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { ToastrService } from 'ngx-toastr';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-scorecard',
  standalone: true,
  templateUrl: './scorecard.html',
  imports: [
    CommonModule,
    FormsModule
  ]
})

export class ScorecardComponent implements OnInit {
  courseId = 0;
  teeBoxId = 0;
  holes: Hole[] = [];
  userId = Number(localStorage.getItem('userId') || 0);
  loading = false;

  constructor(private route: ActivatedRoute, private holeService: HoleService, private http: HttpClient, private toastr: ToastrService) { }

  ngOnInit(): void {
    this.route.paramMap.subscribe(pm => {
      this.courseId = Number(pm.get('courseId'));
      this.teeBoxId = Number(pm.get('teeBoxId'));
      if (!this.courseId || !this.teeBoxId) return;
      this.load();
    });
  }

  load() {
    this.loading = true;

    this.http.get<any[]>(
      `${environment.baseUrl}/scorecard/${this.userId}/${this.teeBoxId}/${this.courseId}`
    ).subscribe({
      next: (res) => {
        this.holes = res.map(h => ({
          holeId: h.holeId,
          teeBoxId: this.teeBoxId,
          holeNumber: h.holeNumber,
          par: h.par,
          handicap: h.handicap,
          yardage: h.yardage,
          score: h.score // this will restore saved score
        }));

        this.holes.sort((a, b) => a.holeNumber - b.holeNumber);
        this.loading = false;
      },
      error: () => {

        this.loading = false;
        this.toastr.error('Failed to load scorecard');
      }
    });
  }

  saveScores() {
    const payload = this.holes.map(h => ({
      userId: this.userId,
      courseId: this.courseId,
      teeBoxId: this.teeBoxId,
      holeId: h.holeId,
      score: h.score ?? null
    }));

    console.log('Saving scores payload:', payload);

    if (!this.courseId || !this.teeBoxId) {
      this.toastr.error('Invalid Course or TeeBox ID');
      return;
    }

    this.http.post(`${environment.baseUrl}/scorecard/save`, payload, { responseType: 'text' }).subscribe({
      next: () => this.toastr.success('Scores saved'),
      error: (err: any) => {
        console.error('Save error:', err);
        const msg = typeof err.error === 'string' ? err.error : (err.message || 'Save failed');
        this.toastr.error(msg);
      }
    });
  }
}