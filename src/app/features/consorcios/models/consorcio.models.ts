export interface ConsorcioListItem {
  id: number;
  codigo: number;
  denominacion: string;
  domicilio: string;
  cuit: string;
  cbu: string;
  cbuCuit: string;
  pedidoId: number;
  contratoId: number;
  contratoDenominacion: string;
  ciudadId: number;
  ciudadNombre?: string;
  provinciaNombre?: string;
  condicionIvaId: number;
  condicionIvaDescripcion: string;
}

export interface ConsorcioCreateRequest {
  codigo: number;
  denominacion: string;
  domicilio: string;
  cuit?: string | null;
  cbu?: string | null;
  cbuCuit?: string | null;
  pedidoId: number;
  ciudadId: number;
  condicionIvaId: number;
}

export interface ConsorcioUpdateRequest {
  codigo: number;
  denominacion: string;
  domicilio: string;
  cuit: string;
  cbu: string;
  cbuCuit: string;
  ciudadId: number;
  condicionIvaId: number;
}

export interface ConsorcioFilter {
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface ConsorciosPaginadosResponse {
  items: ConsorcioListItem[];
  page: number;
  pageSize: number;
  total: number;
}
