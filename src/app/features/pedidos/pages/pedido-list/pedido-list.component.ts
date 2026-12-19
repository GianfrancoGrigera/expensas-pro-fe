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
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from 'src/app/shared/components/confirm-dialog/confirm-dialog.component';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-pedido-list',
  templateUrl: './pedido-list.component.html',
  styleUrls: ['./pedido-list.component.scss'],
})
export class PedidoListComponent implements OnInit, AfterViewInit {
  displayedColumns: string[] = [
    'id',
    'contratoCodigo',
    'denominacion',
    'estado',
    'fechaCreacion',
    'fechaAprobacion',
    'acciones',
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
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
  ) {
    this.filterForm = this.fb.group({
      numeroPedido: [''],
      contrato: [''],
      estado: [''],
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

    const { numeroPedido, contrato, estado } = this.filterForm.value;

    this.pedidosService
      .getPedidos({
        pedidoId: numeroPedido,
        contrato: contrato,
        estado,
      })
      .subscribe({
        next: (res) => {
          this.dataSource.data = res;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.errorMessage =
            'No se pudieron cargar los pedidos. Intentá nuevamente.';
        },
      });
  }

  limpiarFiltros(): void {
    this.contratoIdFiltro = null;
    this.filterForm.reset({
      numeroPedido: '',
      contrato: '',
      estado: ''
    });
  }

  verDetalle(id: number): void {
    this.router.navigate(['/pedidos', id, 'consorcios']);
  }

  duplicarPedido(pedido: PedidoListItem, confirmarConDeuda = false): void {
    this.loading = true;

    this.pedidosService.duplicar(pedido.id, confirmarConDeuda).subscribe({
      next: () => {
        this.loading = false;
        this.snackBar.open(
          `Pedido #${pedido.id} duplicado correctamente.`,
          'Cerrar',
          { duration: 3000 }
        );
        this.cargarPedidos();
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;

        // Caso 1: el backend pide confirmar por deuda vigente (409 Conflict)
        if (err.status === 409 && err.error?.requiresConfirmation) {
          const dialogRef = this.dialog.open(ConfirmDialogComponent, {
            width: '440px',
            data: {
              titulo: 'Advertencia: deuda vigente',
              mensaje:
                err.error.message ||
                'El pedido seleccionado posee deuda vigente. ¿Deseás duplicar el pedido igualmente?',
              textoConfirmar: 'Confirmar',
              textoCancelar: 'Cancelar'
            }
          });

          dialogRef.afterClosed().subscribe((confirmado: boolean) => {
            if (confirmado) {
              this.duplicarPedido(pedido, true);
            }
          });
          return;
        }

        // Caso 2: error de validación (400 BadRequest) u otro
        const msg = err.error?.message || 'No se pudo duplicar el pedido.';
        this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
      }
    });
  }

  cancelarPedido(pedido: PedidoListItem): void {
    if (!this.puedeCancelar(pedido)) return;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Anular pedido',
        mensaje: `¿Estás seguro de que querés cancelar el pedido #${pedido.id}?`,
        textoConfirmar: 'Aceptar',
        textoCancelar: 'Cancelar',
      },
    });

    dialogRef.afterClosed().subscribe((confirmado: boolean) => {
      if (!confirmado) return;

      this.loading = true;
      this.pedidosService.cancelar(pedido.id).subscribe({
        next: (res) => {
          this.loading = false;
          this.snackBar.open(
            res?.message || `Pedido #${pedido.id} cancelado correctamente.`,
            'Cerrar',
            { duration: 3000 },
          );
          this.cargarPedidos();
        },
        error: (err: HttpErrorResponse) => {
          this.loading = false;
          const msg = err.error?.message || 'No se pudo cancelar el pedido.';
          this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
        },
      });
    });
  }

  verHistorial(id: number): void {
    this.router.navigate(['/pedidos', id, 'historial']);
  }

  puedeDuplicar(pedido: PedidoListItem): boolean {
    return this.puedeGestionar && pedido.estado !== 1;
  }

  puedeCancelar(pedido: PedidoListItem): boolean {
    return this.puedeGestionar && pedido.estado === 1;
  }

  getEstadoClass(estado: EstadoPedido): string {
    switch (estado) {
      case 1:
        return 'estado-pendiente';
      case 2:
        return 'estado-activo';
      case 3:
        return 'estado-inactivo';
      case 4:
        return 'estado-cancelado';
      default:
        return 'estado-default';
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

  puedeActivar(pedido: PedidoListItem) {
    return this.puedeGestionar && pedido.estado == 1;
  }

  activarPedido(event: MouseEvent, row: PedidoListItem): void {
    event.stopPropagation();
    if (row.estado !== 1) return;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Activar pedido',
        mensaje: `¿Estás seguro de que querés activar el pedido #${row.id}? Una vez activo, ya no podrás agregar, editar ni eliminar sus consorcios.`,
        textoConfirmar: 'Aceptar',
        textoCancelar: 'Cancelar',
      },
    });

    dialogRef.afterClosed().subscribe((confirmado: boolean) => {
      if (!confirmado) return;

      this.loading = true;
      this.pedidosService.activar(row.id).subscribe({
        next: (res) => {
          this.loading = false;
          this.snackBar.open(
            res?.message || 'Pedido activado correctamente.',
            'Cerrar',
            { duration: 3000 },
          );
          this.cargarPedidos(); // Refresca el listado para reflejar el nuevo estado
        },
        error: (err: HttpErrorResponse) => {
          this.loading = false;
          const msg = err.error?.message || 'No se pudo activar el pedido.';
          this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
        },
      });
    });
  }
}
