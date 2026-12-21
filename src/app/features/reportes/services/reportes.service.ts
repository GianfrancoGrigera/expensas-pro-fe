import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { DeudaProcesadaFilter, DeudaProcesadaItem } from '../models/deuda-procesada.models';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ReportesService {
  private apiUrl = `${environment.apiUrl}/reportes`;

  constructor(private http: HttpClient) {}

  getDeudaProcesada(filtro: DeudaProcesadaFilter): Observable<DeudaProcesadaItem[]> {
    let params = new HttpParams();

    if (filtro.fechaDesde) {
      params = params.set('fechaDesde', this.toIsoDate(filtro.fechaDesde));
    }
    if (filtro.fechaHasta) {
      params = params.set('fechaHasta', this.toIsoDate(filtro.fechaHasta));
    }
    if (filtro.estado) {
      params = params.set('estado', filtro.estado);
    }
    if (filtro.codigoContrato?.trim()) {
      params = params.set('codigoContrato', filtro.codigoContrato.trim());
    }
    if (filtro.codigoConsorcio != null) {
      params = params.set('codigoConsorcio', String(filtro.codigoConsorcio));
    }

    return this.http.get<DeudaProcesadaItem[]>(`${this.apiUrl}/deuda-procesada`, { params });
  }

  private toIsoDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}