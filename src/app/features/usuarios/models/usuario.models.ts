import { UserRole } from '../../../core/models/auth.models';

export interface UsuarioListItem {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  rol: UserRole;
  activo: boolean;
}

export interface UsuarioCreateRequest {
  nombre: string;
  apellido: string;
  email: string;
  password: string;
  rol: UserRole;
}

export interface UsuarioUpdateRequest {
  nombre: string;
  apellido: string;
  email: string;
  rol: UserRole;
}

export interface UsuarioFilter {
  search?: string;
  activo?: boolean | '';
  page?: number;
  pageSize?: number;
}

export interface UsuariosPaginadosResponse {
  items: UsuarioListItem[];
  page: number;
  pageSize: number;
  total: number;
}