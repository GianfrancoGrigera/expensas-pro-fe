import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { PedidoHistorialItem } from 'src/app/features/pedidos/models/pedido.models';
import { PedidosService } from 'src/app/features/pedidos/services/pedidos.service';

@Component({
  selector: 'app-consorcio-historial-drawer',
  templateUrl: './consorcio-historial-drawer.component.html',
  styleUrls: ['./consorcio-historial-drawer.component.scss']
})
export class ConsorcioHistorialDrawerComponent implements OnChanges {
  @Input() pedidoId!: number;
  @Output() closed = new EventEmitter<void>();

  historial: PedidoHistorialItem[] = [];
  displayedColumns: string[] = [
    'fechaCambio',
    'usuarioNombre',
    'codigoConsorcio',
    'propiedadCambio',
    'valorPrevio'
  ];

  loading = false;
  errorMessage: string | null = null;

  constructor(private pedidosService: PedidosService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['pedidoId'] && this.pedidoId) {
      this.cargarHistorial();
    }
  }

  cargarHistorial(): void {
    this.loading = true;
    this.errorMessage = null;

    this.pedidosService.getHistorial(this.pedidoId).subscribe({
      next: items => {
        this.historial = items;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'No se pudo cargar el historial de cambios.';
      }
    });
  }

  cerrar(): void {
    this.closed.emit();
  }
}
