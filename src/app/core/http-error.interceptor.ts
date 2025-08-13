import { HttpInterceptorFn } from '@angular/common/http';
import { retry, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    // quick, safe retry once for transient errors
    retry(1),
    catchError(err => {
      console.error('HTTP error', err);
      return throwError(() => err);
    })
  );
};
