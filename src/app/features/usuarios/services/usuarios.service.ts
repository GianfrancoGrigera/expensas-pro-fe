import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { UsuarioCreateRequest, UsuarioFilter, UsuarioListItem, UsuariosPaginadosResponse, UsuarioUpdateRequest } from '../models/usuario.models';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService {
  private readonly apiUrl = `${environment.apiUrl}/usuarios`;

  constructor(private http: HttpClient) {}

  getUsuarios(filtro: UsuarioFilter = {}): Observable<UsuariosPaginadosResponse> {
    let params = new HttpParams();
    if (filtro.search?.trim()) params = params.set('search', filtro.search.trim());
    if (filtro.activo !== '' && filtro.activo !== undefined) {
      params = params.set('activo', String(filtro.activo));
    }
    if (filtro.page) params = params.set('page', filtro.page.toString());
    if (filtro.pageSize) params = params.set('pageSize', filtro.pageSize.toString());

    return this.http.get<UsuariosPaginadosResponse>(this.apiUrl, { params });
  }

  create(payload: UsuarioCreateRequest): Observable<UsuarioListItem> {
    return this.http.post<UsuarioListItem>(this.apiUrl, payload);
  }

  update(id: number, payload: UsuarioUpdateRequest): Observable<UsuarioListItem> {
    return this.http.put<UsuarioListItem>(`${this.apiUrl}/${id}`, payload);
  }

  desactivar(id: number): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.apiUrl}/${id}/desactivar`, {});
  }

  activar(id: number): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.apiUrl}/${id}/activar`, {});
  }
}
