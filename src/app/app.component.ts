import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { trigger, transition, style, animate, query, group } from '@angular/animations';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatToolbarModule, MatIconModule, MatButtonModule
  ],
  animations: [
    trigger('routeAnim', [
      transition('* <=> *', [
        query(':enter, :leave', style({ position: 'fixed', width: '100%', maxWidth: '1100px' }), { optional: true }),
        group([
          query(':leave', [
            animate('180ms ease', style({ opacity: 0, transform: 'translateY(8px)' }))
          ], { optional: true }),
          query(':enter', [
            style({ opacity: 0, transform: 'translateY(-6px)' }),
            animate('220ms 80ms cubic-bezier(.2,.8,.2,1)', style({ opacity: 1, transform: 'none' }))
          ], { optional: true }),
        ])
      ])
    ])
  ],
  template: `
    <header class="topbar">
      <mat-toolbar color="primary" class="toolbar">
        <span class="brand">
          <mat-icon>local_library</mat-icon>
          Open Library Explorer
        </span>

        <span class="spacer"></span>

        <nav class="nav">
          <a mat-button routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }">
            <mat-icon>home</mat-icon> Home
          </a>
          <a mat-button routerLink="/books" routerLinkActive="active">
            <mat-icon>menu_book</mat-icon> Books
          </a>
          <a mat-button routerLink="/feedback" routerLinkActive="active">
            <mat-icon>forum</mat-icon> Feedback
          </a>
        </nav>
      </mat-toolbar>
    </header>

    <main class="container content" [@routeAnim]>
      <router-outlet />
    </main>

    <footer class="footer container">
      <span>© {{year}} • Angular + Material 3</span>
    </footer>
  `,
  styles: [`
    .topbar {
      position: fixed;
      top: 0; left: 0; right: 0;
      z-index: 1000;
      background: color-mix(in srgb, var(--mat-sys-primary) 8%, transparent);
      backdrop-filter: saturate(120%) blur(6px);
    }
    .toolbar { min-height: var(--topbar-h); }   /* use the global height variable */

    .brand { display: inline-flex; align-items: center; gap: 8px; font-weight: 700; margin-left: 8px; }
    .spacer { flex: 1; }
    .nav { display: inline-flex; gap: 4px; }
    a.active { font-weight: 700; }

    .content { padding-top: var(--topbar-h); }

    .footer { padding: 24px 0; color: var(--mat-sys-on-surface-variant); }
  `]
})
export class AppComponent {
  year = new Date().getFullYear();
}
