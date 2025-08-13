import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { OpenLibraryService } from '../../services/open-library.service';
import { debounceTime, distinctUntilChanged, filter, startWith, switchMap, tap } from 'rxjs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';

@Component({
  standalone: true,
  selector: 'app-books',
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatIconModule,
    MatButtonModule, MatCardModule, MatProgressSpinnerModule
  ],
  animations: [
    trigger('list', [
      transition(':enter', [
        query('.book-card', [
          style({ opacity: 0, transform: 'translateY(8px)' }),
          stagger(40, animate('220ms cubic-bezier(.2,.8,.2,1)', style({ opacity: 1, transform: 'none' })))
        ], { optional: true })
      ])
    ])
  ],
  template: `
    <section class="container">
      <h2 class="title">Search Books</h2>

      <div class="toolbar cardish">
        <mat-form-field appearance="outline" class="field grow">
          <mat-label>Search by title, author, subject…</mat-label>
          <input matInput [formControl]="query" placeholder="e.g. harry potter" />
          <button matSuffix mat-icon-button aria-label="Clear" (click)="reset()" *ngIf="query.value">
            <mat-icon>close</mat-icon>
          </button>
        </mat-form-field>

        <mat-form-field appearance="outline" class="field">
          <mat-label>Sort</mat-label>
          <mat-select [value]="sort()" (selectionChange)="sort.set($event.value)">
            <mat-option value="relevance">Relevance</mat-option>
            <mat-option value="year-desc">Year ↓</mat-option>
            <mat-option value="year-asc">Year ↑</mat-option>
          </mat-select>
        </mat-form-field>
      </div>

      <div class="meta" aria-live="polite">
        <ng-container *ngIf="loading(); else countBlock">
          <mat-progress-spinner mode="indeterminate" diameter="28"></mat-progress-spinner>
          <span class="muted">Loading…</span>
        </ng-container>
        <ng-template #countBlock>
          <span class="muted" *ngIf="total() !== null">{{ total() | number }} results for "{{query.value || ''}}"</span>
        </ng-template>
      </div>

      <div *ngIf="error()" class="error cardish" role="alert">
        <mat-icon>error</mat-icon>
        <span>Something went wrong. Try again later.</span>
      </div>

      <!-- Results -->
      <div class="grid" [@list]>
        <mat-card class="book-card" *ngFor="let b of sortedResults(); trackBy: trackByKey">
          <div class="cover">
            <img [src]="cover(b.cover_i)" [alt]="b.title" loading="lazy" />
          </div>
          <mat-card-content>
            <h3 class="book-title">{{ b.title }}</h3>
            <p class="muted">
              <span *ngIf="b.author_name?.length">By {{ b.author_name.join(', ') }}</span>
              <span *ngIf="b.first_publish_year"> • First published {{ b.first_publish_year }}</span>
              <span *ngIf="b.edition_count"> • {{ b.edition_count }} editions</span>
            </p>
          </mat-card-content>
          <mat-card-actions align="end">
            <a mat-stroked-button color="primary" [href]="workLinkExternal(b.key)" target="_blank" rel="noreferrer">
              Open Library
            </a>
            <a mat-raised-button color="primary" [routerLink]="['/books', b.key.split('/').pop()!]">
              Details
            </a>
          </mat-card-actions>
        </mat-card>
      </div>

      <div *ngIf="!results().length && !loading()" class="empty muted">
        No matches. Try a different search.
      </div>

      <div class="pager" *ngIf="total() && total()! > pageSize">
        <button mat-stroked-button [disabled]="page() === 1" (click)="prev()">Previous</button>
        <span>Page {{ page() }}</span>
        <button mat-stroked-button [disabled]="(page() * pageSize) >= (total() ?? 0)" (click)="next()">Next</button>
      </div>
    </section>
  `,
  styles: [`
    .title { margin: 16px 0 8px; }
    .toolbar { display:flex; gap: 12px; padding: 12px; margin: 12px 0 8px; align-items: end; }
    .field { min-width: 220px; }
    .grow { flex: 1; }
    .meta { display:flex; align-items:center; gap:10px; min-height: 40px; }
    .muted { color: var(--mat-sys-on-surface-variant); }
    .error { display:flex; align-items:center; gap:8px; padding: 12px; margin: 8px 0; color: #b3261e; }

    .grid {
      display:grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 16px;
      margin-top: 12px;
    }

    .book-card {
      display:flex; flex-direction:column; overflow:hidden;
    }
    .cover { height: 280px; overflow:hidden; display:flex; align-items:center; justify-content:center; background: var(--mat-sys-surface-container-low); }
    .cover img { width: 100%; height: 100%; object-fit: cover; }
    .book-title { margin: 8px 0 4px; }

    .empty { text-align:center; padding: 24px 0; }

    .pager { display:flex; gap:12px; align-items:center; justify-content:center; margin: 16px 0 24px; }
  `]
})
export class BooksComponent {
  constructor(
    private api: OpenLibraryService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    const q = this.route.snapshot.queryParamMap.get('q') ?? 'harry potter';
    const p = Number(this.route.snapshot.queryParamMap.get('page') ?? '1');
    this.query.setValue(q, { emitEvent: false });
    this.page.set(Number.isFinite(p) && p > 0 ? p : 1);
    this.load(q, this.page());

    this.query.valueChanges.pipe(
      startWith(q),
      filter(v => v !== null),
      debounceTime(300),
      distinctUntilChanged(),
      tap(v => {
        this.page.set(1);
        this.pushState(v || '', 1);
        this.loading.set(true); this.error.set(false);
      }),
      switchMap(v => this.fetch(v || 'javascript', 1))
    ).subscribe();
  }

  // state
  query = new FormControl<string>('', { nonNullable: true });
  results = signal<any[]>([]);
  total = signal<number | null>(null);
  loading = signal<boolean>(false);
  error = signal<boolean>(false);
  page = signal<number>(1);
  pageSize = 100;
  sort = signal<'relevance'|'year-desc'|'year-asc'>('relevance');

  sortedResults = computed(() => {
    const items = [...this.results()];
    if (this.sort() === 'year-desc') items.sort((a, b) => (b.first_publish_year || 0) - (a.first_publish_year || 0));
    if (this.sort() === 'year-asc')  items.sort((a, b) => (a.first_publish_year || 0) - (b.first_publish_year || 0));
    return items;
  });

  // helpers
  cover = (cover_i?: number) => this.api.coverUrl({ cover_i }, 'M');
  workLinkExternal = (key: string) => this.api.workUrlByKey(key);
  trackByKey = (_: number, item: any) => item.key;

  private pushState(q: string, page: number) {
    this.router.navigate([], { relativeTo: this.route, queryParams: { q, page }, queryParamsHandling: 'merge' });
  }

  private fetch(query: string, page: number) {
    return this.api.searchBooks(query, page).pipe(
      tap({
        next: (res) => {
          this.results.set(res.docs || []);
          this.total.set(res.numFound ?? null);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
          this.error.set(true);
        }
      })
    );
  }

  private load(q: string, p: number) {
    this.loading.set(true); this.error.set(false);
    this.fetch(q, p).subscribe();
  }

  next() {
    this.page.update(p => p + 1);
    this.pushState(this.query.value || '', this.page());
    this.load(this.query.value || '', this.page());
  }

  prev() {
    if (this.page() === 1) return;
    this.page.update(p => p - 1);
    this.pushState(this.query.value || '', this.page());
    this.load(this.query.value || '', this.page());
  }

  reset() {
    this.query.setValue('');
    this.results.set([]);
    this.total.set(0);
    this.page.set(1);
    this.pushState('', 1);
  }
}
