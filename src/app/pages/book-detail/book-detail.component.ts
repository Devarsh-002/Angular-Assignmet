import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OpenLibraryService } from '../../services/open-library.service';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  standalone: true,
  selector: 'app-book-detail',
  imports: [CommonModule, RouterLink, MatChipsModule, MatIconModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    <section class="container">
      <a mat-stroked-button color="primary" routerLink="/books">
        <mat-icon>arrow_back</mat-icon> Back to results
      </a>

      <div class="loading" *ngIf="loading()">
        <mat-progress-spinner mode="indeterminate"></mat-progress-spinner>
      </div>

      <div class="cardish detail" *ngIf="work() as w">
        <h2>{{ w.title }}</h2>

        <p class="muted" *ngIf="w.description as d">
          {{ (typeof d === 'string' ? d : d?.value) || '' }}
        </p>

        <mat-chip-set *ngIf="w.subjects?.length">
          <mat-chip *ngFor="let s of w.subjects" appearance="outlined">{{ s }}</mat-chip>
        </mat-chip-set>

        <div class="meta">
          <div *ngIf="w.first_publish_date"><mat-icon>event</mat-icon> First published: {{ w.first_publish_date }}</div>
          <div *ngIf="w.latest_revision"><mat-icon>history</mat-icon> Revisions: {{ w.latest_revision }}</div>
          <div *ngIf="w.covers?.length"><mat-icon>image</mat-icon> Covers: {{ w.covers.length }}</div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .detail { padding: 16px; margin-top: 16px; }
    .muted { color: var(--mat-sys-on-surface-variant); }
    .meta { display:flex; gap: 16px; flex-wrap: wrap; margin-top: 8px; color: var(--mat-sys-on-surface-variant); }
    .meta mat-icon { font-size: 18px; vertical-align: middle; margin-right: 6px; }
    .loading { display:flex; justify-content:center; padding: 24px; }
  `]
})
export class BookDetailComponent {
  private route = inject(ActivatedRoute);
  private api = inject(OpenLibraryService);

  work = signal<any | null>(null);
  loading = signal(true);
  error = signal(false);

  constructor() {
    const workId = this.route.snapshot.paramMap.get('workId')!;
    this.api.getWork(workId).subscribe({
      next: w => { this.work.set(w); this.loading.set(false); },
      error: () => { this.error.set(true); this.loading.set(false); }
    });
  }
}
