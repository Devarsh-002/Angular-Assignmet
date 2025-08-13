import { ServerRoute, RenderMode } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'books/:workId', renderMode: RenderMode.Client }
];
