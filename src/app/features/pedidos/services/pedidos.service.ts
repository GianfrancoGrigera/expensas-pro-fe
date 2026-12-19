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
    if (filtro.contrato) {
      params = params.set('contrato', filtro.contrato);
    }
    if (filtro.estado) {
      params = params.set('estado', filtro.estado);
    }

    return this.http.get<PedidoListItem[]>(this.apiUrl, { params });
  }

  duplicar(id: number, confirmarConDeuda = false): Observable<PedidoListItem> {
    let params = new HttpParams();
    if (confirmarConDeuda) {
      params = params.set('confirmarConDeuda', 'true');
    }

    return this.http.post<PedidoListItem>(`${this.apiUrl}/${id}/duplicar`, {}, { params });
  }

  cancelar(id: number): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.apiUrl}/${id}/anular`, {});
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

  activar(id: number): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.apiUrl}/${id}/activar`, {});
  }

  getById(pedidoId: number): Observable<PedidoListItem> {
    return this.http.get<PedidoListItem>(
      `${this.apiUrl}/${pedidoId}`
    );
  }

  descargarAnexo(pedidoId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${pedidoId}/anexo`, { responseType: 'blob' });
  }
}