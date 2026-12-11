import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, map, Observable, of, startWith } from 'rxjs';
import { localEndpoints } from '../config/local-endpoints';
import { Order, Product } from '../models/catalog';

export type LoadState<T> =
  | { status: 'loading' }
  | { status: 'ready'; data: T }
  | { status: 'error'; message: string };

export function loadState<T>(request: Observable<T>): Observable<LoadState<T>> {
  return request.pipe(
    map((data): LoadState<T> => ({ status: 'ready', data })),
    catchError((error: unknown) => of<LoadState<T>>({ status: 'error', message: describeError(error) })),
    startWith<LoadState<T>>({ status: 'loading' })
  );
}

function describeError(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    switch (error.status) {
      case 401: return 'Votre session n’est plus valide. Connectez-vous à nouveau.';
      case 403: return 'Votre compte ne dispose pas du rôle requis.';
      case 404: return 'Cette ressource est introuvable.';
      case 0:
      case 502:
      case 503: return 'Le service est indisponible. Réessayez dans un instant.';
    }
  }
  return 'Le chargement a échoué.';
}

@Injectable({ providedIn: 'root' })
export class CatalogApi {
  constructor(private readonly http: HttpClient) {}

  products(): Observable<Product[]> {
    return this.http.get<Product[]>(`${localEndpoints.inventory}/api/products`);
  }

  orders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${localEndpoints.orders}/api/orders`);
  }

  order(id: string): Observable<Order> {
    return this.http.get<Order>(`${localEndpoints.orders}/api/orders/${encodeURIComponent(id)}`);
  }
}
