import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

export interface Hole {
  holeId: number;
  teeBoxId: number;
  holeNumber: number;
  par: number;
  handicap: number;
  yardage: number;
  score?: number;
  netScore?: number;
}

@Injectable({ providedIn: 'root' })
export class HoleService {
  private read = `${environment.baseUrl}/holes`;       // GET
  private admin = `${environment.baseUrl}/courseadmin`; // PUT/DELETE

  constructor(private http: HttpClient) { }

  getByTeeBox(teeBoxId: number): Observable<Hole[]> {
    return this.http.get<Hole[]>(`${this.read}/teebox/${teeBoxId}`);
  }

 updateHole(hole: Hole) {
  const body = {
    holeId: hole.holeId,
    teeBoxId: hole.teeBoxId,
    holeNumber: hole.holeNumber,
    par: hole.par,
    handicap: hole.handicap,
    yardage: hole.yardage
  };

  return this.http.put(`${this.admin}/hole/${hole.holeId}`, body);
}


  deleteHole(holeId: number) {
    return this.http.delete(`${this.admin}/hole/${holeId}`);
  }
}
