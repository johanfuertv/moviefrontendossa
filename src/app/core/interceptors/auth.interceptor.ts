import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  console.log('Auth interceptor processing request:', {
    url: req.url,
    method: req.method,
    hasToken: !!token
  });

  if (token) {
    const authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    console.log('Request authorized with token');
    return next(authReq);
  }

  console.log('Request without authorization token');
  return next(req);
};
