import { Component } from '@angular/core';
import { ContratoListItem } from '../../models/contrato.models';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ContratosService } from '../../services/contratos.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { PageEvent } from '@angular/material/paginator';

@Component({
  selector: 'app-contrato-list',
  templateUrl: './contrato-list.component.html',
  styleUrls: ['./contrato-list.component.scss']
})
export class ContratoListComponent {
  displayedColumns: string[] = [
    'numeroContrato',
    'cliente',
    'fechaInicio',
    'fechaFin',
    'estado',
    'acciones'
  ];

  contratos: ContratoListItem[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  loading = false;
  errorMessage: string | null = null;

  filterForm: FormGroup;
  puedeCrear = false;

  contratoEditandoId: number | null = null;
  drawerInitialTab = 0;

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
          this.contratos = res.items;
          this.total = res.total;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.errorMessage = 'No se pudieron cargar los contratos. Intentá nuevamente.';
        }
      });
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.cargarContratos();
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

  getEstadoColor(estado: string): string {
    switch (estado) {
      case 'Activo':
        return 'primary';
      case 'Vencido':
        return 'warn';
      default:
        return 'accent';
    }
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
