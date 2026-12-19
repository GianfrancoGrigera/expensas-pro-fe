import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { PedidoFilter, PedidoHistorialItem, PedidoListItem } from '../models/pedido.models';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PedidosService {
  private readonly apiUrl = `${environment.apiUrl}/pedidos`;

  constructor(private http: HttpClient) {}

  getPedidos(filtro: PedidoFilter = {}): Observable<PedidoListItem[]> {
    let params = new HttpParams();

    if (filtro.pedidoId) {
      params = params.set('pedidoId', filtro.pedidoId.toString());
    }
    if (filtro.codigoContrato) {
      params = params.set('codigoContrato', filtro.codigoContrato);
    }
    if (filtro.estado) {
      params = params.set('estado', filtro.estado);
    }
    if (filtro.contratoId) {
      params = params.set('contratoId', filtro.contratoId.toString());
    }
    if (filtro.page) {
      params = params.set('page', filtro.page.toString());
    }
    if (filtro.pageSize) {
      params = params.set('pageSize', filtro.pageSize.toString());
    }

    return this.http.get<PedidoListItem[]>(this.apiUrl, { params });
  }

  duplicar(id: number): Observable<PedidoListItem> {
    return this.http.post<PedidoListItem>(`${this.apiUrl}/${id}/duplicar`, {});
  }

  cancelar(id: number): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.apiUrl}/${id}/cancelar`, {});
  }

  getHistorial(id: number): Observable<PedidoHistorialItem[]> {
    return this.http.get<PedidoHistorialItem[]>(`${this.apiUrl}/${id}/historial`);
  }

  descargarListado(pedidoId: number, search?: string): Observable<Blob> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }

    return this.http.get(`${this.apiUrl}/${pedidoId}/exportar`, {
      params,
      responseType: 'blob'
    });
  }
}