// import { Component, Input } from '@angular/core';

// @Component({
//   selector: 'app-topbar',
//   standalone: true,
//   templateUrl: './topbar.html',
//   styleUrls: ['./topbar.css']
// })
// export class TopbarComponent {
//   @Input() isCollapsed = false;

//   logout() {
//     window.location.href = '/login';
//   }
// }

import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LayoutStateService } from '../services/layout-state.service';
import { Signal } from '@angular/core';

@Component({
  selector: 'app-topbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './topbar.html',
  styleUrls: ['./topbar.css']
})
export class TopbarComponent {
  private layout = inject(LayoutStateService);
  private router = inject(Router);
 menuOpen = false;

  isCollapsed: Signal<boolean> = this.layout.sidebarCollapsed;

  toggleSidebar() {
    this.layout.toggleSidebar();
  }
toggleMenu(e?: MouseEvent) {
    e?.stopPropagation();
    this.menuOpen = !this.menuOpen;
  }

  closeMenu() {
    this.menuOpen = false;
  }

  // close when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(e: Event) {
    this.menuOpen = false;
  }
  logout() {
    this.router.navigate(['/login']);
  }
}
