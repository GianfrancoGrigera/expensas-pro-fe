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
  envioBoleta: boolean;
  medioPagoEfectivo: boolean;
  medioPagoTransferencia: boolean;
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

export interface ContratoCreateRequest {
  codigo: string;
  denominacion: string;
  domicilio: string;
  codigoPostal: string;
  ciudadId: number;
  telefono: string;
  emailPrincipal: string;
  personaContacto: string;
  usuarioRepresentanteId: number;
  emailAdministrador: string;
  envioBoletaUsuarioFinal: boolean;
  condicionIvaId: number;
  cuit: string;
  medioPagoEfectivo: boolean;
  medioPagoTransferencia: boolean;
  cbu?: string | null;
  domicilioPuntoPago?: string | null;
}


export interface ContratoUpdateRequest {
  denominacion: string;
  domicilio: string;
  codigoPostal: string;
  ciudadId: number;
  telefono: string;
  emailPrincipal: string;
  personaContacto: string;
  usuarioRepresentanteId: number;
  emailAdministrador: string;
  envioBoletaUsuarioFinal: boolean;
  condicionIvaId: number;
  cuit: string;
  medioPagoEfectivo: boolean;
  medioPagoTransferencia: boolean;
  cbu?: string | null;
  domicilioPuntoPago?: string | null;
}

export interface ContratoDetalle extends ContratoCreateRequest {
  id: number;
  estado: string;
}

export interface ContratoHistorialItem {
  id: number;
  seccion: string;
  campo: string;
  valorPrevio?: string | null;
  fechaCambio: string;
  usuarioId: number;
  usuarioNombre: string;
}