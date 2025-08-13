import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';
import { OpenLibrarySearchResponse, OpenLibraryDoc } from '../models/open-library.models';

@Injectable({ providedIn: 'root' })
export class OpenLibraryService {
  private readonly BASE = 'https://openlibrary.org';
  private readonly cache = new Map<string, any>();

  constructor(private http: HttpClient) {}

  searchBooks(query: string, page = 1): Observable<OpenLibrarySearchResponse> {
    const q = (query ?? '').trim() || 'javascript';
    const params = new HttpParams().set('q', q).set('page', page);
    const cacheKey = `search:${q}:page:${page}`;

    if (this.cache.has(cacheKey)) {
      return of(this.cache.get(cacheKey));
    }

    return this.http
      .get<OpenLibrarySearchResponse>(`${this.BASE}/search.json`, { params })
      .pipe(tap(res => this.cache.set(cacheKey, res)));
  }

  getWork(workId: string): Observable<any> {
    const cacheKey = `work:${workId}`;
    if (this.cache.has(cacheKey)) return of(this.cache.get(cacheKey));
    return this.http.get(`${this.BASE}/works/${workId}.json`).pipe(
      tap(res => this.cache.set(cacheKey, res))
    );
  }

  coverUrl(doc: Pick<OpenLibraryDoc, 'cover_i'>, size: 'S' | 'M' | 'L' = 'M'): string {
    return doc?.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-${size}.jpg`
      : `https://placehold.co/200x300?text=No+Cover`;
  }

  workUrlByKey(docKey: string): string {
    return `${this.BASE}${docKey}`;
  }
}
