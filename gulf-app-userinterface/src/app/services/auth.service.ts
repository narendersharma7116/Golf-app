import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environment.baseUrl}/auth`;

  constructor(private http: HttpClient) { }

  // ✅ Register
  register(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

 login(data: any): Observable<any> {
  return this.http.post<any>(`${this.apiUrl}/login`, data).pipe(
    tap(res => {
      if (res.token) {
        localStorage.setItem('jwtToken', res.token);
        localStorage.setItem('userRole', res.role);
        localStorage.setItem('userName', res.username);
        localStorage.setItem('userId', res.id); // ✅ store ID
      }
    })
  );
}


  logout(): void {
    localStorage.removeItem('jwtToken'); // ✅ fixed
  }

  getToken(): string | null {
    return localStorage.getItem('jwtToken'); // ✅ match everywhere
  }

  // ✅ Decode Token (to get user details)
  getDecodedToken(): any | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch {
      return null;
    }
  }

  // ✅ Get Role from JWT
  getUserRole(): string | null {
    const decoded = this.getDecodedToken();
    return decoded?.role || null;
  }

  // ✅ Check Login
  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}
