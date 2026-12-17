export type UserRole = "Admin" | "Representante" | "Administrativo";

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  expiration: Date;
  usuarioId: number;
  email: string;
  nombreCompleto: string;
  rol: UserRole;
}

export interface RecuperarPasswordRequest {
  email: string;
}

export interface ApiMessageResponse {
  message: string;
}