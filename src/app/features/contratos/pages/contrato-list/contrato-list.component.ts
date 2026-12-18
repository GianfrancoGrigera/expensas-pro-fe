import { AfterViewInit, Component, ViewChild } from '@angular/core';
import { ContratoListItem } from '../../models/contrato.models';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ContratosService } from '../../services/contratos.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-contrato-list',
  templateUrl: './contrato-list.component.html',
  styleUrls: ['./contrato-list.component.scss']
})
export class ContratoListComponent implements AfterViewInit {
  displayedColumns: string[] = [
    'codigo',
    'denominacion',
    'estado',
    'provinciaNombre',
    'acciones'
  ];

  total = 0;
  page = 1;
  pageSize = 10;
  loading = false;
  errorMessage: string | null = null;
  dataSource = new MatTableDataSource<ContratoListItem>([]);

  filterForm: FormGroup;
  puedeCrear = false;

  contratoEditandoId: number | null = null;
  drawerInitialTab = 0;

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private contratosService: ContratosService,
    private authService: AuthService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.filterForm = this.fb.group({
      search: [''],
      estado: ['']
    });
  }

  ngOnInit(): void {
    this.puedeCrear = this.authService.hasRole(['Admin', 'Administrativo']);
    this.cargarContratos();

    this.filterForm.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe(() => {
        this.page = 1;
        this.cargarContratos();
      });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
  }

  cargarContratos(): void {
    this.loading = true;
    this.errorMessage = null;

    const { busqueda, activo } = this.filterForm.value;

    this.contratosService
      .getContratos({
        busqueda,
        activo,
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
          this.errorMessage = 'No se pudieron cargar los contratos. Intentá nuevamente.';
        }
      });
  }

  limpiarFiltros(): void {
    this.filterForm.reset({ busqueda: '', activo: '' });
  }

  verContrato(id: number): void {
    this.router.navigate(['/contratos', id]);
  }

  nuevoContrato(): void {
    this.router.navigate(['/contratos/nuevo']);
  }

  abrirEdicion(id: number): void {
    this.drawerInitialTab = 0;
    this.contratoEditandoId = id;
  }

  cerrarEdicion(): void {
    this.contratoEditandoId = null;
  }

  onContratoGuardado(): void {
    this.contratoEditandoId = null;
    this.cargarContratos();
  }

  verHistorial(id: number): void {
    this.drawerInitialTab = 2;
    this.contratoEditandoId = id;
  }
}
