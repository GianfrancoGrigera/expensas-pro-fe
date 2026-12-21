export type EstadoPedido =
  | 1 // Pendiente
  | 2 // Activo
  | 3 // Inactivo
  | 4; // Cancelado

export interface PedidoListItem {
  id: number;
  contratoId: number;
  contratoCodigo: number;
  contratoDenominacion: string;
  fechaCreacion: string;
  fechaAprobacion?: string | null;
  estado: EstadoPedido;
  cantidadConsorcios?: number;
}

export interface PedidoFilter {
  pedidoId?: number;
  contrato?: string;
  estado?: number;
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