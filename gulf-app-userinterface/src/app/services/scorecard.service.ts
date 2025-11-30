import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface ScorecardStats {
    totalRounds: number;
    averageScore: number;
    bestScore: number;
    coursesPlayed: number;
}

export interface ScorecardHistory {
    scorecardId: number;
    date: string;
    courseName: string;
    score: number;
    netScore: number;
    par: number;
}

@Injectable({ providedIn: 'root' })
export class ScorecardService {
    private baseUrl = `${environment.baseUrl}/scorecard`;

    constructor(private http: HttpClient) { }

    getUserStats(userId: number): Observable<ScorecardStats> {
        return this.http.get<ScorecardStats>(`${this.baseUrl}/stats/${userId}`);
    }

    getUserHistory(userId: number): Observable<ScorecardHistory[]> {
        return this.http.get<ScorecardHistory[]>(`${this.baseUrl}/history/${userId}`);
    }

    deleteScorecard(id: number) {
        return this.http.delete(`${this.baseUrl}/${id}`);
    }
}
