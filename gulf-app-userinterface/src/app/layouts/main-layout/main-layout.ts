import { Component, Signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TopbarComponent } from '../../topbar/topbar';
import { SidebarComponent } from '../../sidebar/sidebar';
import { LayoutStateService } from '../../services/layout-state.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, TopbarComponent, SidebarComponent],
  templateUrl: './main-layout.html',
  styleUrls: ['./main-layout.css']
})
export class MainLayoutComponent {
  isCollapsed: Signal<boolean>;

  constructor(private layout: LayoutStateService) {
    this.isCollapsed = this.layout.sidebarCollapsed;
  }
}