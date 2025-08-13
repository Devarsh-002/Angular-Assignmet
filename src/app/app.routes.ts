import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent),
    title: 'Open Library Explorer | Home'
  },
  {
    path: 'books',
    loadComponent: () => import('./pages/books/books.component').then(m => m.BooksComponent),
    title: 'Open Library Explorer | Books'
  },
  {
    path: 'books/:workId',
    loadComponent: () => import('./pages/book-detail/book-detail.component').then(m => m.BookDetailComponent),
    title: 'Open Library Explorer | Book'
  },
  {
    path: 'feedback',
    loadComponent: () => import('./pages/feedback/feedback.component').then(m => m.FeedbackComponent),
    title: 'Open Library Explorer | Feedback'
  },
  { path: '**', redirectTo: '' }
];
