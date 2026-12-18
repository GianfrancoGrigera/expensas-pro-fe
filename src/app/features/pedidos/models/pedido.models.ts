export type EstadoPedido =
  | 1 // Pendiente
  | 2 // Activo
  | 3 // Inactivo
  | 4; // Cancelado

export interface PedidoListItem {
  id: number;
  contratoId: number;
  contratoCodigo: string;
  contratoDenominacion: string;
  fechaCreacion: string;
  fechaAprobacion?: string | null;
  estado: EstadoPedido;
  cantidadConsorcios?: number;
}

export interface PedidoFilter {
  pedidoId?: number;
  codigoContrato?: string;
  estado?: number;
  contratoId?: number | null;
  page?: number;
  pageSize?: number;
}

export interface PedidoHistorialItem {
  id: number;
  fechaCambio: string;
  usuarioId: number;
  usuarioNombre: string;
  codigoConsorcio: string;
  propiedadCambio: string;
  valorPrevio?: string | null;
}