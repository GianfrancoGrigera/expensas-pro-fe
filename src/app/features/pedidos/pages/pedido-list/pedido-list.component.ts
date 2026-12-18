import { Component, OnInit } from '@angular/core';
import { EstadoPedido, PedidoListItem } from '../../models/pedido.models';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PedidosService } from '../../services/pedidos.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'app-pedido-list',
  templateUrl: './pedido-list.component.html',
  styleUrls: ['./pedido-list.component.scss']
})
export class PedidoListComponent implements OnInit {
  displayedColumns: string[] = [
    'numeroPedido',
    'contrato',
    'periodo',
    'fechaCreacion',
    'estado',
    'acciones'
  ];

  pedidos: PedidoListItem[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  loading = false;
  errorMessage: string | null = null;

  filterForm: FormGroup;
  contratoIdFiltro: number | null = null;
  puedeGestionar = false;

  readonly estados: EstadoPedido[] = ['Pendiente', 'Activo', 'Inactivo', 'Cancelado'];

  constructor(
    private pedidosService: PedidosService,
    private authService: AuthService,
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.filterForm = this.fb.group({
      search: [''],
      estado: ['']
    });
  }

  ngOnInit(): void {
    this.puedeGestionar = this.authService.hasRole(['Admin', 'Administrativo']);

    const contratoParam = this.route.snapshot.queryParamMap.get('contratoId');
    this.contratoIdFiltro = contratoParam ? Number(contratoParam) : null;

    this.cargarPedidos();

    this.filterForm.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe(() => {
        this.page = 1;
        this.cargarPedidos();
      });
  }

  cargarPedidos(): void {
    this.loading = true;
    this.errorMessage = null;

    const { pedidoId, codigoContrato, estado } = this.filterForm.value;

    this.pedidosService
      .getPedidos({
        pedidoId,
        codigoContrato,
        estado,
        contratoId: this.contratoIdFiltro,
        page: this.page,
        pageSize: this.pageSize
      })
      .subscribe({
        next: res => {
          this.pedidos = res.items;
          this.total = res.total;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.errorMessage = 'No se pudieron cargar los pedidos. Intentá nuevamente.';
        }
      });
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.cargarPedidos();
  }

  limpiarFiltros(): void {
    this.contratoIdFiltro = null;
    this.filterForm.reset({ search: '', estado: '' });
  }

  verDetalle(id: number): void {
    this.router.navigate(['/pedidos', id]);
  }

  duplicarPedido(pedido: PedidoListItem): void {
    this.pedidosService.duplicar(pedido.id).subscribe({
      next: () => {
        this.snackBar.open(`Pedido ${pedido.id} duplicado correctamente.`, 'Cerrar', {
          duration: 3000
        });
        this.cargarPedidos();
      },
      error: () => {
        this.snackBar.open('No se pudo duplicar el pedido.', 'Cerrar', {
          duration: 3000
        });
      }
    });
  }

  cancelarPedido(pedido: PedidoListItem): void {
    this.pedidosService.cancelar(pedido.id).subscribe({
      next: () => {
        this.snackBar.open(`Pedido ${pedido.id} cancelado.`, 'Cerrar', {
          duration: 3000
        });
        this.cargarPedidos();
      },
      error: () => {
        this.snackBar.open('No se pudo cancelar el pedido.', 'Cerrar', {
          duration: 3000
        });
      }
    });
  }

  verHistorial(id: number): void {
    this.router.navigate(['/pedidos', id, 'historial']);
  }

  puedeDuplicar(pedido: PedidoListItem): boolean {
    return this.puedeGestionar && pedido.estado !== 'Cancelado';
  }

  puedeCancelar(pedido: PedidoListItem): boolean {
    return this.puedeGestionar && pedido.estado === 'Pendiente';
  }

  getEstadoColor(estado: EstadoPedido): string {
    switch (estado) {
      case 'Completado':
        return 'primary';
      case 'EnProceso':
        return 'accent';
      case 'Cancelado':
        return 'warn';
      default:
        return '';
    }
  }
}