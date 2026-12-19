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
  unidadesFuncionales?: number;
  barrioPrivado: boolean;
  provinciaId: number;
}

export interface ConsorcioCreateRequest {
  codigo: number;
  denominacion: string;
  domicilio: string;
  unidadesFuncionales?: number;
  cuit?: string | null;
  cbu?: string | null;
  cbuCuit?: string | null;
  ciudadId: number;
  condicionIvaId: number;
  barrioPrivado: boolean;
  pedidoId: number;
}
export interface ConsorcioUpdateRequest {
  codigo: number;
  denominacion: string;
  domicilio: string;
  unidadesFuncionales?: number;
  cuit: string;
  cbu: string;
  cbuCuit: string;
  ciudadId: number;
  condicionIvaId: number;
  barrioPrivado: boolean;
  pedidoId: number;
}

export interface ConsorcioFilter {
  search?: string;
}