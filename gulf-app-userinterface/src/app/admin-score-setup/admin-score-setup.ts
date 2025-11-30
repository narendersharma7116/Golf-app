import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule, HttpHeaders } from '@angular/common/http';
import { environment } from '../../environments/environment';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-admin-score-setup',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './admin-score-setup.html',
  styleUrls: ['./admin-score-setup.css']
})
export class AdminScoreSetupComponent implements OnInit {
  users: any[] = [];
  scorecards: any[] = [];
  selectedUser: any = null;
  setupModal: bootstrap.Modal | null = null;
  loading = false;

  constructor(private http: HttpClient) { }

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ Authorization: `Bearer ${token || ''}` });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    const headers = this.getAuthHeaders();
    this.http.get<any[]>(`${environment.baseUrl}/User/list`, { headers }).subscribe({
      next: (res: any[]) => {
        this.users = res.filter(u => u.role?.toLowerCase() !== 'admin');
      },
      error: err => console.error('Error fetching users:', err)
    });
  }

  /** ========== MODAL HANDLERS ========== **/
  openCourseSetup(): void {
    this.selectedUser = null;
    this.loadCourseSetup();

    const modalEl = document.getElementById('setupModal');
    if (modalEl) {
      this.setupModal = new bootstrap.Modal(modalEl, { backdrop: 'static' });
      this.setupModal.show();
    }
  }

  openSetupModal(user: any): void {
    this.selectedUser = user;
    this.loadUserScorecard(user.id);

    const modalEl = document.getElementById('setupModal');
    if (modalEl) {
      this.setupModal = new bootstrap.Modal(modalEl, { backdrop: 'static' });
      this.setupModal.show();
    }
  }

  closeModal(): void {
    if (this.setupModal) {
      this.setupModal.hide();
      this.setupModal = null;
    }
    this.selectedUser = null;
    this.scorecards = [];
  }

  /** ========== DATA LOADERS ========== **/
  loadCourseSetup(): void {
    const headers = this.getAuthHeaders();
    this.loading = true;
    this.http.get<any[]>(`${environment.baseUrl}/Scorecard/course`, { headers }).subscribe({
      next: res => {
        this.scorecards = res;
        this.loading = false;
      },
      error: err => {
        console.error('Error loading course setup:', err);
        this.loading = false;
      }
    });
  }

  loadUserScorecard(userId: number): void {
    this.loading = true;
    const headers = this.getAuthHeaders();

    this.http.get<any[]>(`${environment.baseUrl}/Scorecard/${userId}`, { headers }).subscribe({
      next: res => {
        this.scorecards = res.map(r => ({
          holeNumber: r.holeNumber,
          par: r.par,
          handicap: r.handicap,
          yards: r.yards,
          score: r.score ?? 0,
          netScore: r.netScore ?? 0,
          userId
        }));
        this.loading = false;
      },
      error: err => {
        console.error('Error loading player setup:', err);
        this.loading = false;
      }
    });
  }

  /** ========== SAVE HANDLER (Unified) ========== **/
  saveSetup(): void {
    const payload = this.scorecards.map(s => ({
      holeNumber: s.holeNumber,
      userId: this.selectedUser ? this.selectedUser.id : null,
      par: s.par,
      handicap: s.handicap,
      yards: s.yards,
      score: s.score
    }));

    const headers = this.getAuthHeaders();
    this.http.post(`${environment.baseUrl}/Scorecard/save`, payload, { headers }).subscribe({
      next: (res: any) => {
        alert(res);
        this.closeModal();
      },
      error: err => console.error('Error saving setup:', err)
    });
  }

  /** ========== DELETE USER ========== **/
  deleteUser(id: number): void {
    if (!confirm('Delete this player?')) return;
    const headers = this.getAuthHeaders();
    this.http.delete(`${environment.baseUrl}/User/${id}`, { headers }).subscribe({
      next: () => {
        alert('Player deleted.');
        this.loadUsers();
      },
      error: err => console.error(err)
    });
  }
}
