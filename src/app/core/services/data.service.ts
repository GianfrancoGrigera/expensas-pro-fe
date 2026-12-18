import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CiudadOption, SelectOption, SelectOptionWithDescription } from '../models/options.models';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  private readonly apiUrl = `${environment.apiUrl}/datos-referencia`;

  constructor(private http: HttpClient) {}

  getProvincias(): Observable<SelectOption[]> {
    return this.http.get<SelectOption[]>(`${this.apiUrl}/provincias`);
  }

  getCiudadesByProvincia(provinciaId: number): Observable<CiudadOption[]> {
    return this.http.get<CiudadOption[]>(`${this.apiUrl}/provincias/${provinciaId}/ciudades`);
  }

  getRepresentantes(): Observable<SelectOption[]> {
    return this.http.get<SelectOption[]>(`${this.apiUrl}/representantes`);
  }

  getCondicionesIva(): Observable<SelectOptionWithDescription[]> {
    return this.http.get<SelectOptionWithDescription[]>(`${this.apiUrl}/condiciones-iva`);
  }
}