import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { OpenLibraryService } from './open-library.service';

describe('OpenLibraryService', () => {
  let svc: OpenLibraryService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    svc = TestBed.inject(OpenLibraryService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('searchBooks calls Open Library and caches by query+page', () => {
    const q = 'tolkien';
    svc.searchBooks(q, 1).subscribe(res => {
      expect(res.numFound).toBe(1);
    });

    const req = http.expectOne(r => r.url.includes('/search.json') && r.params.get('q') === q && r.params.get('page') === '1');
    req.flush({ numFound: 1, start: 0, docs: [] });

    // second call should hit cache — no new HTTP request
    svc.searchBooks(q, 1).subscribe(res => {
      expect(res.numFound).toBe(1);
    });
  });

  it('getWork fetches a work and caches it', () => {
    svc.getWork('OL45804W').subscribe(res => {
      expect(res).toEqual({ title: 'The Hobbit' });
    });
    const req = http.expectOne('https://openlibrary.org/works/OL45804W.json');
    req.flush({ title: 'The Hobbit' });

    // cached
    svc.getWork('OL45804W').subscribe(res => {
      expect(res.title).toBe('The Hobbit');
    });
  });
});
