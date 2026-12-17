export type UserRole = "Admin" | "Representante" | "Administrativo";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  expiracion: string;
  usuarioId: number;
  email: string;
  nombreCompleto: string;
  rol: UserRole;
  contratoId: number | null;
}

export interface RecuperarPasswordRequest {
  email: string;
}

export interface ApiMessageResponse {
  message: string;
}