import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../../environments/environment';
import { AuthService } from '../services/auth.service';
import { ScorecardService, ScorecardStats, ScorecardHistory } from '../services/scorecard.service';
import { CourseService, Course } from '../services/course.service';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class Dashboard implements OnInit {

  username = '';
  userId = 0;
  totalPlayers = 0;
  leaderboard: any[] = [];

  stats: ScorecardStats = {
    totalRounds: 0,
    averageScore: 0,
    bestScore: 0,
    coursesPlayed: 0
  };

  recentRounds: ScorecardHistory[] = [];
  loading = false;

  // Course Selection

  constructor(
    private auth: AuthService,
    private http: HttpClient,
    private scorecardService: ScorecardService,
    private courseService: CourseService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    const decoded = this.auth.getDecodedToken();
    this.username = decoded?.username || decoded?.unique_name || decoded?.name || 'Guest';
    this.userId = Number(localStorage.getItem('userId') || 0);

    this.loadPlayersCount();
    this.loadLeaderboard();
    if (this.userId) {
      this.loadUserStats();
      this.loadHistory();
    }
  }

  loadPlayersCount() {
    this.http.get<any>(`${environment.baseUrl}/user/count`)
      .subscribe({
        next: (res) => this.totalPlayers = res.totalPlayers,
        error: () => this.totalPlayers = 0
      });
  }

  loadLeaderboard() {
    this.http.get<any[]>(`${environment.baseUrl}/user/leaderboard`)
      .subscribe({
        next: (res) => this.leaderboard = res,
        error: () => this.leaderboard = []
      });
  }

  loadUserStats() {
    this.scorecardService.getUserStats(this.userId).subscribe({
      next: (res) => this.stats = res,
      error: () => console.error('Failed to load stats')
    });
  }

  loadHistory() {
    this.loading = true;
    this.scorecardService.getUserHistory(this.userId).subscribe({
      next: (res) => { this.recentRounds = res; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  deleteRound(id: number) {
    if (!confirm('Delete this scorecard?')) return;
    this.scorecardService.deleteScorecard(id).subscribe({
      next: () => { this.loadHistory(); this.loadUserStats(); },
      error: () => alert('Failed to delete')
    });
  }


}
