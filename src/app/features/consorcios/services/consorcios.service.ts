import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { ConsorcioCreateRequest, ConsorcioFilter, ConsorcioListItem, ConsorciosPaginadosResponse, ConsorcioUpdateRequest } from '../models/consorcio.models';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConsorciosService {
  private readonly apiUrl = `${environment.apiUrl}/pedidos`;

  constructor(private http: HttpClient) {}

  getConsorcios(pedidoId: number, filtro: ConsorcioFilter = {}): Observable<ConsorciosPaginadosResponse> {
    let params = new HttpParams();
    if (filtro.search?.trim()) params = params.set('search', filtro.search.trim());
    if (filtro.page) params = params.set('page', filtro.page.toString());
    if (filtro.pageSize) params = params.set('pageSize', filtro.pageSize.toString());

    return this.http.get<ConsorciosPaginadosResponse>(
      `${this.apiUrl}/${pedidoId}/consorcios`,
      { params }
    );
  }

  getById(pedidoId: number, consorcioId: number): Observable<ConsorcioListItem> {
    return this.http.get<ConsorcioListItem>(
      `${this.apiUrl}/${pedidoId}/consorcios/${consorcioId}`
    );
  }

  create(pedidoId: number, payload: ConsorcioCreateRequest): Observable<ConsorcioListItem> {
    return this.http.post<ConsorcioListItem>(
      `${this.apiUrl}/${pedidoId}/consorcios`,
      payload
    );
  }

  update(pedidoId: number, consorcioId: number, payload: ConsorcioUpdateRequest): Observable<ConsorcioListItem> {
    return this.http.put<ConsorcioListItem>(
      `${this.apiUrl}/${pedidoId}/consorcios/${consorcioId}`,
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
