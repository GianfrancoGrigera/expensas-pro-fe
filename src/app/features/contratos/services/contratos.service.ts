import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { ContratoCreateRequest, ContratoFilter, ContratoHistorialItem, ContratoListItem, ContratosPaginadosResponse, ContratoUpdateRequest } from '../models/contrato.models';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ContratosService {
  private readonly apiUrl = `${environment.apiUrl}/contratos`;

  constructor(private http: HttpClient) {}

  getContratos(filtro: ContratoFilter = {}): Observable<ContratosPaginadosResponse> {
    let params = new HttpParams();

    if (filtro.busqueda?.trim()) {
      params = params.set('search', filtro.busqueda.trim());
    }
    if (filtro.activo !== undefined) {
      params = params.set('activo', filtro.activo);
    }
    if (filtro.page) {
      params = params.set('page', filtro.page.toString());
    }
    if (filtro.pageSize) {
      params = params.set('pageSize', filtro.pageSize.toString());
    }

    return this.http.get<ContratosPaginadosResponse>(this.apiUrl, { params });
  }

  getById(id: number): Observable<ContratoListItem> {
    return this.http.get<ContratoListItem>(`${this.apiUrl}/${id}`);
  }

  create(payload: ContratoCreateRequest): Observable<ContratoListItem> {
    return this.http.post<ContratoListItem>(this.apiUrl, payload);
  }

  update(id: number, payload: ContratoUpdateRequest): Observable<ContratoListItem> {
    return this.http.put<ContratoListItem>(`${this.apiUrl}/${id}`, payload);
  }

  getHistorial(id: number): Observable<ContratoHistorialItem[]> {
    return this.http.get<ContratoHistorialItem[]>(`${this.apiUrl}/${id}/historial`);
}
}
