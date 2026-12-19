import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { EstadoPedido, PedidoListItem } from '../../models/pedido.models';
import { FormBuilder, FormGroup } from '@angular/forms';
import { PedidosService } from '../../services/pedidos.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-pedido-list',
  templateUrl: './pedido-list.component.html',
  styleUrls: ['./pedido-list.component.scss']
})
export class PedidoListComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = [
    'id',
    'contratoCodigo',
    'denominacion',
    'estado',
    'fechaCreacion',
    'fechaAprobacion',
    'acciones'
  ];

  total = 0;
  page = 1;
  pageSize = 10;
  loading = false;
  errorMessage: string | null = null;

  filterForm: FormGroup;
  contratoIdFiltro: number | null = null;
  puedeGestionar = false;

  dataSource = new MatTableDataSource<PedidoListItem>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  readonly estados: EstadoPedido[] = [1, 2, 3, 4];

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

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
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
          this.dataSource.data = res;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.errorMessage = 'No se pudieron cargar los pedidos. Intentá nuevamente.';
        }
      });
  }

  limpiarFiltros(): void {
    this.contratoIdFiltro = null;
    this.filterForm.reset({ search: '', estado: '' });
  }

  verDetalle(id: number): void {
    this.router.navigate(['/pedidos', id, 'consorcios']);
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
    return this.puedeGestionar && pedido.estado !== 4;
  }

  puedeCancelar(pedido: PedidoListItem): boolean {
    return this.puedeGestionar && pedido.estado === 1;
  }

  getEstadoColor(estado: EstadoPedido): string {
    switch (estado) {
      case 1:
        return 'primary';
      case 2:
        return 'accent';
      case 4:
        return 'warn';
      default:
        return '';
    }
  }

  getEstadoNombre(estado: EstadoPedido): string {
    switch (estado) {
      case 1:
        return 'Pendiente';
      case 2:
        return 'Activo';
      case 3:
        return 'Inactivo';
      case 4:
        return 'Cancelado';
      default:
        return estado;
    }
  }
}