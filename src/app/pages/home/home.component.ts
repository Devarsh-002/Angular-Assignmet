import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [RouterLink, MatButtonModule, MatCardModule, MatIconModule],
  template: `
    <section class="hero container">
      <h1>Discover books with Open Library</h1>
      <p>Search millions of titles, explore authors, and dive into editions using a free public API.</p>
      <div class="actions">
        <a mat-raised-button color="primary" routerLink="/books">
          <mat-icon>search</mat-icon> Start Searching
        </a>
        <a mat-stroked-button color="primary" routerLink="/feedback">
          <mat-icon>forum</mat-icon> Send Feedback
        </a>
      </div>
    </section>

    <section class="container grid">
      <mat-card class="cardish">
        <mat-card-header>
          <mat-card-title>Client-side Routing</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          Seamless navigation with Angular Router for Home, Books, and Feedback.
        </mat-card-content>
      </mat-card>

      <mat-card class="cardish">
        <mat-card-header>
          <mat-card-title>API via Service</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          Clean HttpClient integration through a dedicated Angular service.
        </mat-card-content>
      </mat-card>

      <mat-card class="cardish">
        <mat-card-header>
          <mat-card-title>Reactive Forms</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          Accessible validation and instant feedback using ReactiveFormsModule.
        </mat-card-content>
      </mat-card>
    </section>
  `,
  styles: [`
    .hero { text-align:center; padding: 48px 0 24px; }
    .hero h1 { font-size: clamp(1.8rem, 2.8vw, 3rem); margin: 0 0 8px; }
    .hero p { color: var(--mat-sys-on-surface-variant); margin: 0 0 16px; }
    .actions { display:flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
    .grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(260px,1fr)); gap: 16px; margin: 24px 0; }
  `]
})
export class HomeComponent {}
