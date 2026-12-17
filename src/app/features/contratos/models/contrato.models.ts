export interface ContratoListItem {
  id: number;
  codigo: string;
  denominacion: string;
  domicilio: string;
  telefono: string;
  emailPrincipal: string;
  personaContacto: string;
  emailAdministrador: string;
  cuit: string;
  cbu: string;
  domicilioPuntoPago: string;
  activo: boolean;
  ciudadId: number;
  ciudadNombre: string;
  provinciaId: number;
  provinciaNombre: string;
  condicionIvaId: number;
  condicionIvaDescripcion: string;
  usuarioRepresentanteId: number;
  UsuarioRepresentanteNombre: string;
}

export interface ContratoFilter {
  busqueda?: string;
  activo?: boolean;
  provinciaId?: number;
  page?: number;
  pageSize?: number;
}

export interface ContratosPaginadosResponse {
  items: ContratoListItem[];
  page: number;
  pageSize: number;
  total: number;
}