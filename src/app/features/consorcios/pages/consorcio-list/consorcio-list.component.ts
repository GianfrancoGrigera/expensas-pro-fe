import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { ConsorcioListItem } from '../../models/consorcio.models';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConsorciosService } from '../../services/consorcios.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { PedidosService } from 'src/app/features/pedidos/services/pedidos.service';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from 'src/app/shared/components/confirm-dialog/confirm-dialog.component';
import { HttpErrorResponse } from '@angular/common/http';
import { EstadoPedido, PedidoListItem } from 'src/app/features/pedidos/models/pedido.models';
import { CargarExpensasDialogComponent } from '../../components/cargar-expensas-dialog/cargar-expensas-dialog.component';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-consorcio-list',
  templateUrl: './consorcio-list.component.html',
  styleUrls: ['./consorcio-list.component.scss']
})
export class ConsorcioListComponent implements OnInit, AfterViewInit {
  pedidoId!: number;
  estadoPedido: EstadoPedido = 1;

  displayedColumns: string[] = [
    'codigo',
    'denominacion',
    'domicilio',
    'ciudad',
    'cuit',
    'acciones'
  ];

  dataSource = new MatTableDataSource<ConsorcioListItem>([]);
  loading = false;
  errorMessage: string | null = null;
  filterForm: FormGroup;

  // Estado para controlar el Drawer lateral (siguiente paso)
  drawerAbierto = false;
  drawerModo: 'create' | 'edit' | 'view' = 'view';
  consorcioSeleccionadoId: number | null = null;

  historialDrawerAbierto = false;
  pedido!: PedidoListItem;
  puedeCargarDeuda = false;
  puedeGestionar = false;

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private consorciosService: ConsorciosService,
    private snackBar: MatSnackBar,
    private pedidosService: PedidosService,
    private dialog: MatDialog,
    private authService: AuthService
  ) {
    this.filterForm = this.fb.group({
      search: ['']
    });
  }

  get esPedidoPendiente(): boolean {
    return this.estadoPedido === 1;
  }

  get esPedidoActivo(): boolean {
    return this.estadoPedido === 2;
  }

  ngOnInit(): void {
    this.puedeCargarDeuda = this.authService.hasRole(['Admin', 'Administrativo']);
    this.puedeGestionar = this.authService.hasRole(['Admin', 'Representante']);
    this.loading = true;
    this.pedidoId = Number(this.route.snapshot.paramMap.get('pedidoId'));

    this.pedidosService.getById(this.pedidoId).subscribe({
      next: (pedido) => {
        this.pedido = pedido;
        this.loading = false;
        this.estadoPedido = pedido.estado;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'No se pudo cargar la información del pedido.';
      },
    });

    if (!this.pedidoId || isNaN(this.pedidoId)) {
      this.errorMessage = 'Pedido inválido.';
      return;
    }

    this.cargarConsorcios();

    this.filterForm.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe(() => {
        this.cargarConsorcios();
      });
  }

  cargarConsorcios(): void {
    this.loading = true;
    this.errorMessage = null;

    this.consorciosService
      .getConsorcios(this.pedidoId, this.filterForm.value.search,)
      .subscribe({
        next: res => {
          this.dataSource.data = res;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.errorMessage = 'No se pudieron cargar los consorcios del pedido.';
        }
      });
  }

  volverAPedidos(): void {
    this.router.navigate(['/pedidos']);
  }

  abrirNuevo(): void {
    if (!this.esPedidoPendiente) return;
    this.drawerModo = 'create';
    this.consorcioSeleccionadoId = null;
    this.drawerAbierto = true;
  }

  verConsorcio(row: ConsorcioListItem): void {
    this.drawerModo = 'view';
    this.consorcioSeleccionadoId = row.id;
    this.drawerAbierto = true;
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  editarConsorcio(event: MouseEvent, row: ConsorcioListItem): void {
    event.stopPropagation(); // Evita disparar el click de la fila (ver)
    if (!this.esPedidoPendiente) return;
    this.drawerModo = 'edit';
    this.consorcioSeleccionadoId = row.id;
    this.drawerAbierto = true;
  }

  eliminarConsorcio(event: MouseEvent, row: ConsorcioListItem): void {
    event.stopPropagation();
    if (!this.esPedidoPendiente) return;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Eliminar consorcio',
        mensaje: `¿Estás seguro de que querés eliminar el consorcio "${row.codigo} - ${row.denominacion}"? Esta acción no se puede deshacer.`,
        textoConfirmar: 'Eliminar',
        textoCancelar: 'Cancelar'
      }
    });

    dialogRef.afterClosed().subscribe((confirmado: boolean) => {
      if (!confirmado) return;

      this.loading = true;
      this.consorciosService.delete(row.id).subscribe({
        next: res => {
          this.loading = false;
          this.snackBar.open(
            res?.message || 'Consorcio eliminado correctamente.',
            'Cerrar',
            { duration: 3000 }
          );
          this.cargarConsorcios();
        },
        error: (err: HttpErrorResponse) => {
          this.loading = false;
          const msg =
            err.error?.message ||
            'No se pudo eliminar el consorcio.';
          this.snackBar.open(msg, 'Cerrar', { duration: 4000 });
        }
      });
    });
  }

  cargarDeuda(event: MouseEvent, consorcio: ConsorcioListItem): void {
    event.stopPropagation();
    
    const ref = this.dialog.open(CargarExpensasDialogComponent, {
      width: '520px',
      disableClose: true,
      data: { consorcioId: consorcio.id, consorcioNombre: consorcio.denominacion }
    });

    ref.afterClosed().subscribe(res => {
      if (!res?.exito) return;

      this.snackBar.open(res.mensaje, 'Cerrar', { duration: 4000 });

      const confirmRef = this.dialog.open(ConfirmDialogComponent, {
        width: '420px',
        data: {
          titulo: 'Enviar boletas',
          mensaje: 'El archivo se procesó correctamente. ¿Deseás enviar las boletas por correo a los propietarios?',
          textoConfirmar: 'Enviar boletas',
          textoCancelar: 'Ahora no'
        }
      });

      confirmRef.afterClosed().subscribe((confirmado: boolean) => {
        if (!confirmado) return;
        this.consorciosService.enviarBoletas(res.cargaExpensaId).subscribe({
          next: env => this.snackBar.open(env.message, 'Cerrar', { duration: 4000 }),
          error: () => this.snackBar.open('Ocurrió un error al enviar las boletas.', 'Cerrar', { duration: 4000 })
        });
      });
    });
  }

  verHistorial(): void {
    this.drawerAbierto = false;
    this.historialDrawerAbierto = true;
  }

  cerrarHistorial(): void {
    this.historialDrawerAbierto = false;
  }

  descargarAnexo(): void {
    this.pedidosService.descargarAnexo(this.pedidoId).subscribe({
      next: blob => this.abrirPdfEnNuevaPestana(blob),
      error: () => this.snackBar.open('No se pudo descargar el anexo.', 'Cerrar', { duration: 3000 })
    });
  }

  descargarListado(): void {
    const { search } = this.filterForm.value;

    this.pedidosService.descargarListado(this.pedidoId, search).subscribe({
      next: blob => this.descargarArchivo(blob, `Consorcios_Pedido_${this.pedidoId}.xlsx`),
      error: () => this.snackBar.open('No se pudo descargar el listado.', 'Cerrar', { duration: 3000 })
    });
  }

  cerrarDrawer(): void {
    this.drawerAbierto = false;
    this.consorcioSeleccionadoId = null;
  }

  onConsorcioGuardado(): void {
    this.cerrarDrawer();
    this.cargarConsorcios();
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

  private descargarArchivo(blob: Blob, nombre: string): void {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  private abrirPdfEnNuevaPestana(blob: Blob): void {
    const url = window.URL.createObjectURL(blob);
    window.open(url, '_blank');

    setTimeout(() => window.URL.revokeObjectURL(url), 10000);
  }
}
