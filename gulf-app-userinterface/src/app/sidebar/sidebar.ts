import { Component, computed, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LayoutStateService } from '../services/layout-state.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrls: ['./sidebar.css']
})
export class SidebarComponent {
  sidebarCollapsed: Signal<boolean>;
  isCollapsed: Signal<boolean>;
  role: string | null = localStorage.getItem('userRole');

  constructor(private router: Router, private layout: LayoutStateService) {
    this.sidebarCollapsed = this.layout.sidebarCollapsed;
    this.isCollapsed = computed(() => this.sidebarCollapsed());
  }

  toggleSidebar() {
    this.layout.toggleSidebar();
  }

  logout() {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('userRole');
    this.router.navigate(['/login']);
  }

  navigate() {
    this.router.navigate(['/dashboard']);
  }

  goToScorecard() {
    if (this.role === 'Admin') {
      this.router.navigate(['/admin-setup']);
    } else {
      this.router.navigate(['/scorecard']);
    }
  }
}