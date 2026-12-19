import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { ConsorcioCreateRequest, ConsorcioListItem, ConsorcioUpdateRequest } from '../models/consorcio.models';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConsorciosService {
  private readonly apiUrl = `${environment.apiUrl}`;

  constructor(private http: HttpClient) {}

  getConsorcios(pedidoId: number, search?: string): Observable<ConsorcioListItem[]> {
    let params = new HttpParams().set('pedidoId', pedidoId.toString());

    if (search?.trim()) {
      params = params.set('search', search.trim());
    }

    return this.http.get<ConsorcioListItem[]>(`${this.apiUrl}/consorcios`, { params });
  }

  getById(consorcioId: number): Observable<ConsorcioListItem> {
    return this.http.get<ConsorcioListItem>(
      `${this.apiUrl}/consorcios/${consorcioId}`
    );
  }

  create(payload: ConsorcioCreateRequest): Observable<ConsorcioListItem> {
    return this.http.post<ConsorcioListItem>(
      `${this.apiUrl}/consorcios`,
      payload
    );
  }

  update(consorcioId: number, payload: ConsorcioUpdateRequest): Observable<ConsorcioListItem> {
    return this.http.put<ConsorcioListItem>(
      `${this.apiUrl}/consorcios/${consorcioId}`,
      payload
    );
  }

  delete(pedidoId: number, consorcioId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${pedidoId}/consorcios/${consorcioId}`
    );
  }

  descargarAnexo(pedidoId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${pedidoId}/anexo`, { responseType: 'blob' });
  }

  descargarListado(pedidoId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${pedidoId}/consorcios/exportar`, { responseType: 'blob' });
  }
}
