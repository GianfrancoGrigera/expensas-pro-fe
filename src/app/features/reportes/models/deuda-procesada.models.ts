export interface DeudaProcesadaFilter {
  fechaDesde?: Date | null;
  fechaHasta?: Date | null;
  estado?: string;
  codigoContrato?: string;
  codigoConsorcio?: number | null;
}

export interface DeudaProcesadaItem {
  cargaExpensaId: number;
  fechaProcesamiento: string;
  codigoContrato: number;
  codigoConsorcio: number;
  totalDeuda: number;
  registrosProcesados: number;
  fechaVigencia: string;
  estado: 'Vigente' | 'Vencida';
  estaVencida: boolean;
}