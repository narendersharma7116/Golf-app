import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

@Component({
    selector: 'app-auth',
    standalone: true,
    imports: [CommonModule, FormsModule, HttpClientModule],
    templateUrl: './auth.html',
    styleUrls: ['./auth.css']
})
export class AuthComponent {
    isSignUpMode = false;
    loading = false;
    errorMessage = '';

    // form fields
    name = '';
    email = '';
    password = '';
    username = '';

    private loginUrl = `${environment.baseUrl}/Auth/login`;
    private registerUrl = `${environment.baseUrl}/Auth/register`;

    constructor(private http: HttpClient, private router: Router) { }

    toggleMode(isSignUp: boolean) {
        this.isSignUpMode = isSignUp;
        this.errorMessage = '';
    }

    onLogin() {
        debugger;
        if (!this.email || !this.password) {
            this.errorMessage = 'Email and password are required.';
            return;
        }

        this.loading = true;
        this.http.post(this.loginUrl, { Email: this.email, Password: this.password }).subscribe({
            next: (res: any) => {
                this.loading = false;
                localStorage.setItem('jwtToken', res.token);
                localStorage.setItem('userRole', res.role);
                localStorage.setItem('userId', res.id);

                if (res.role === 'Admin') {this.router.navigate(['/dashboard']);}
                else  { this.router.navigate(['/dashboard']);}
               
            },
            error: (err) => {
                console.error(err);
                this.loading = false;
                this.errorMessage = 'Invalid email or password.';
            }
        });
    }

    onRegister() {
        debugger;
        if (!this.name || !this.email || !this.password) {
            this.errorMessage = 'All fields are required.';
            return;
        }

        this.loading = true;
        this.http.post(this.registerUrl, {
            FullName: this.name,
            Email: this.email,
            Password: this.password,
            Username: this.username
        }).subscribe({
            next: () => {
                this.loading = false;
                alert('Registration successful! Please login.');
                this.toggleMode(false);
            },
            error: (err) => {
                console.error(err);
                this.loading = false;
                this.errorMessage = 'Registration failed.';
            }
        });
    }
}
