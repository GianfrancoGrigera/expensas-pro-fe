import { Component, OnInit } from '@angular/core';
import { PedidoHistorialItem } from '../../models/pedido.models';
import { ActivatedRoute, Router } from '@angular/router';
import { PedidosService } from '../../services/pedidos.service';

@Component({
  selector: 'app-pedido-historial',
  templateUrl: './pedido-historial.component.html',
  styleUrls: ['./pedido-historial.component.scss']
})
export class PedidoHistorialComponent implements OnInit {
  pedidoId!: number;
  historial: PedidoHistorialItem[] = [];
  displayedColumns: string[] = ['fechaCambio', 'usuarioNombre', 'codigoConsorcio', 'propiedadCambio', 'valorPrevio'];

  loading = false;
  errorMessage: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private pedidosService: PedidosService
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.pedidoId = Number(idParam);

    if (!this.pedidoId || isNaN(this.pedidoId)) {
      this.errorMessage = 'Identificador de pedido inválido.';
      return;
    }

    this.cargarHistorial();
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
        this.errorMessage = 'No se pudo cargar el historial del pedido. Intentá nuevamente.';
      }
    });
  }

  volver(): void {
    this.router.navigate(['/pedidos']);
  }
}