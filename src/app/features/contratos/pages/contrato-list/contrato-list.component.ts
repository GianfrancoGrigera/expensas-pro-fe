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

  loading = false;
  errorMessage: string | null = null;
  dataSource = new MatTableDataSource<ContratoListItem>([]);

  filterForm: FormGroup;
  puedeCrear = false;

  contratoEditandoId: number | null = null;
  drawerInitialTab = 0;
  drawerReadOnly = false;

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  constructor(
    private contratosService: ContratosService,
    private authService: AuthService,
    private fb: FormBuilder,
    private router: Router
  ) {
    this.filterForm = this.fb.group({
      busqueda: [''],
      activo: [null]
    });
  }

  ngOnInit(): void {
    this.puedeCrear = this.authService.hasRole(['Admin', 'Representante']);
    this.cargarContratos();

    this.filterForm.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe(() => {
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
    this.filterForm.reset({ busqueda: '', activo: null });
  }

  verContrato(id: number): void {
    this.drawerInitialTab = 0;
    this.drawerReadOnly = true;
    this.contratoEditandoId = id;
  }

  nuevoContrato(): void {
    this.router.navigate(['/contratos/nuevo']);
  }

  abrirEdicion(contrato: ContratoListItem): void {
    this.drawerInitialTab = 0;
    this.drawerReadOnly = false;
    this.contratoEditandoId = contrato.id;
    this.drawerReadOnly = contrato ? !contrato.activo : false;
  }

  cerrarEdicion(): void {
    this.contratoEditandoId = null;
  }

  onContratoGuardado(): void {
    this.contratoEditandoId = null;
    this.drawerReadOnly = false;
    this.cargarContratos();
  }

  verHistorial(contrato: ContratoListItem): void {
    this.drawerInitialTab = 2;
    this.drawerReadOnly = !contrato.activo || !this.puedeCrear;
    this.contratoEditandoId = contrato.id;
  }
}
