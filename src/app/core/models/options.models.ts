export interface SelectOption {
  id: number;
  nombre: string;
}

export interface CiudadOption extends SelectOption {
  codigoPostal: string;
  provinciaId?: number;
}

export interface SelectOptionWithDescription {
  id: number;
  descripcion: string;
}