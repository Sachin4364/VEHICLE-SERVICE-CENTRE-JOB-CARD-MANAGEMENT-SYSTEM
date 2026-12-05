import { Component, HostListener, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { GlobalSearchComponent } from './core/layout/global-search.component';

type Theme = 'dark' | 'light';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, GlobalSearchComponent],
  templateUrl: './app.html'
})
export class App {
  readonly menuOpen = signal(false);
  readonly theme = signal<Theme>(this.readTheme());
  readonly navItems = [
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/customers', label: 'Customers' },
    { path: '/vehicles', label: 'Vehicles' },
    { path: '/bookings', label: 'Bookings' },
    { path: '/job-cards', label: 'Job cards' },
    { path: '/technicians', label: 'Technicians' },
    { path: '/reports', label: 'Reports' }
  ];

  constructor() {
    this.applyTheme(this.theme());
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  toggleTheme(): void {
    const nextTheme = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(nextTheme);
    this.applyTheme(nextTheme);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('vsc-theme', nextTheme);
    }
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  private readTheme(): Theme {
    return typeof localStorage !== 'undefined' && localStorage.getItem('vsc-theme') === 'light'
      ? 'light'
      : 'dark';
  }

  private applyTheme(theme: Theme): void {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset['theme'] = theme;
    }
  }

  @HostListener('document:keydown', ['$event'])
  onEscape(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      this.closeMenu();
    }
  }
}
