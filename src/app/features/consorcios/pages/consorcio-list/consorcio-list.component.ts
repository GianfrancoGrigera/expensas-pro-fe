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

@Component({
  selector: 'app-consorcio-list',
  templateUrl: './consorcio-list.component.html',
  styleUrls: ['./consorcio-list.component.scss']
})
export class ConsorcioListComponent implements OnInit, AfterViewInit {
  pedidoId!: number;
  estadoPedido = ''; // Ej: 'Pendiente' | 'Activo' | 'Completado' | 'Cancelado'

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

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private consorciosService: ConsorciosService,
    private snackBar: MatSnackBar,
    private pedidosService: PedidosService
  ) {
    this.filterForm = this.fb.group({
      search: ['']
    });
  }

  get esPedidoPendiente(): boolean {
    return this.estadoPedido === 'Pendiente';
  }

  get esPedidoActivo(): boolean {
    return this.estadoPedido === 'Activo';
  }

  ngOnInit(): void {
    this.pedidoId = Number(this.route.snapshot.paramMap.get('pedidoId'));
    // Se puede recibir por queryParam o resolverse desde el endpoint de pedido
    this.estadoPedido = this.route.snapshot.queryParamMap.get('estado') ?? 'Pendiente';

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
    // En el paso de Eliminación conectamos el MatDialog de confirmación
  }

  cargarDeuda(event: MouseEvent, row: ConsorcioListItem): void {
    event.stopPropagation();
    if (!this.esPedidoActivo) return;
    this.snackBar.open(`Cargar deuda para consorcio ${row.codigo}`, 'Cerrar', { duration: 2500 });
  }

  verHistorial(): void {
    this.drawerAbierto = false;
    this.historialDrawerAbierto = true;
  }

  cerrarHistorial(): void {
    this.historialDrawerAbierto = false;
  }

  descargarAnexo(): void {
    this.consorciosService.descargarAnexo(this.pedidoId).subscribe({
      next: blob => this.descargarArchivo(blob, `Anexo_Pedido_${this.pedidoId}.pdf`),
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

  private descargarArchivo(blob: Blob, nombre: string): void {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nombre;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}
