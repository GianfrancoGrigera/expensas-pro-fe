import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CiudadOption, SelectOption } from 'src/app/core/models/options.models';
import { ConsorciosService } from '../../services/consorcios.service';
import { DataService } from 'src/app/core/services/data.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { ConsorcioCreateRequest, ConsorcioUpdateRequest } from '../../models/consorcio.models';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-consorcio-drawer',
  templateUrl: './consorcio-drawer.component.html',
  styleUrls: ['./consorcio-drawer.component.scss']
})
export class ConsorcioDrawerComponent implements OnChanges {
  @Input() pedidoId!: number;
  @Input() consorcioId: number | null = null;
  @Input() modo: 'create' | 'edit' | 'view' = 'view';

  @Output() closed = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();

  form: FormGroup;
  provincias: SelectOption[] = [];
  ciudades: CiudadOption[] = [];

  loading = false;
  saving = false;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private consorciosService: ConsorciosService,
    private dataService: DataService,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      codigo: ['', [Validators.required, Validators.maxLength(50)]],
      denominacion: ['', [Validators.required, Validators.maxLength(150)]],
      domicilio: ['', [Validators.required, Validators.maxLength(200)]],
      provinciaId: [null, [Validators.required]],
      ciudadId: [{ value: null, disabled: true }, [Validators.required]],
      codigoPostal: [{ value: '', disabled: true }, [Validators.required, Validators.maxLength(20)]],
      cantidadUnidades: [null, [Validators.min(1)]],
      cuit: ['', [Validators.pattern(/^\d{11}$/)]]
    });

    this.configurarCascadaUbicacion();
  }

  get isCreate(): boolean {
    return this.modo === 'create';
  }

  get isEdit(): boolean {
    return this.modo === 'edit';
  }

  get isView(): boolean {
    return this.modo === 'view';
  }

  get titulo(): string {
    if (this.isCreate) return 'Nuevo consorcio';
    if (this.isEdit) return 'Editar consorcio';
    return 'Detalle del consorcio';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['modo'] || changes['consorcioId']) {
      this.errorMessage = null;
      this.inicializarFormulario();
    }
  }

  private inicializarFormulario(): void {
    this.form.reset();
    this.ciudades = [];

    if (this.isCreate) {
      this.form.enable({ emitEvent: false });
      this.form.get('ciudadId')?.disable({ emitEvent: false });
      this.form.get('codigoPostal')?.disable({ emitEvent: false });
      this.cargarProvincias();
      return;
    }

    if (this.consorcioId !== null) {
      this.cargarConsorcio(this.consorcioId);
    }
  }

  private cargarProvincias(): void {
    this.loading = true;
    this.dataService.getProvincias().subscribe({
      next: provincias => {
        this.provincias = provincias;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'No se pudieron cargar las provincias.';
      }
    });
  }

  private cargarConsorcio(id: number): void {
    this.loading = true;

    forkJoin({
      consorcio: this.consorciosService.getById(this.pedidoId, id),
      provincias: this.dataService.getProvincias()
    }).subscribe({
      next: ({ consorcio, provincias }) => {
        this.provincias = provincias;

        const aplicarDatos = () => {
          this.form.patchValue(
            {
              codigo: consorcio.codigo,
              denominacion: consorcio.denominacion,
              domicilio: consorcio.domicilio,
              // provinciaId: consorcio.provinciaId ?? null,
              ciudadId: consorcio.ciudadId,
              // codigoPostal: consorcio.codigoPostal,
              // cantidadUnidades: consorcio.cantidadUnidades ?? null,
              cuit: consorcio.cuit ?? ''
            },
            { emitEvent: false }
          );

          if (this.isView) {
            this.form.disable({ emitEvent: false });
          } else {
            this.form.enable({ emitEvent: false });
            this.form.get('codigo')?.disable({ emitEvent: false }); // El código no se edita
            this.form.get('codigoPostal')?.disable({ emitEvent: false });
            // if (!consorcio.provinciaId) {
            //   this.form.get('ciudadId')?.disable({ emitEvent: false });
            // }
          }

          this.loading = false;
        };

        // TODO: VER ESTO
        // if (consorcio.provinciaId) {
        //   this.dataService.getCiudadesByProvincia(consorcio.provinciaId).subscribe({
        //     next: ciudades => {
        //       this.ciudades = ciudades;
        //       aplicarDatos();
        //     },
        //     error: () => {
        //       this.loading = false;
        //       this.errorMessage = 'No se pudieron cargar las ciudades del consorcio.';
        //     }
        //   });
        // } else {
        //   aplicarDatos();
        // }
        aplicarDatos();
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'No se pudo cargar la información del consorcio.';
      }
    });
  }

  private configurarCascadaUbicacion(): void {
    const ciudadCtrl = this.form.get('ciudadId');
    const cpCtrl = this.form.get('codigoPostal');

    this.form.get('provinciaId')?.valueChanges.subscribe((provinciaId: number | null) => {
      if (this.isView) return;

      this.ciudades = [];
      ciudadCtrl?.setValue(null, { emitEvent: false });
      cpCtrl?.setValue('');

      if (provinciaId) {
        ciudadCtrl?.enable({ emitEvent: false });
        this.dataService.getCiudadesByProvincia(provinciaId).subscribe({
          next: ciudades => (this.ciudades = ciudades),
          error: () => (this.errorMessage = 'No se pudieron cargar las ciudades de la provincia.')
        });
      } else {
        ciudadCtrl?.disable({ emitEvent: false });
      }
    });

    ciudadCtrl?.valueChanges.subscribe((ciudadId: number | null) => {
      if (this.isView) return;
      const ciudad = this.ciudades.find(c => c.id === ciudadId);
      cpCtrl?.setValue(ciudad?.codigoPostal ?? '');
    });
  }

  guardar(): void {
    if (this.isView) return;
    this.errorMessage = null;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.saving = true;

    const basePayload: ConsorcioUpdateRequest = {
      codigo: raw.codigo,
      denominacion: raw.denominacion.trim(),
      domicilio: raw.domicilio.trim(),
      // codigoPostal: raw.codigoPostal.trim(),
      ciudadId: Number(raw.ciudadId),
      // cantidadUnidades: raw.cantidadUnidades ? Number(raw.cantidadUnidades) : undefined,
      cuit: raw.cuit?.trim() || null,
      cbu: raw.cbu?.trim() || null,
      cbuCuit: raw.cbuCuit?.trim() || null,
      condicionIvaId: Number(raw.condicionIvaId)
    };

    const request$ =
      this.isEdit && this.consorcioId !== null
        ? this.consorciosService.update(this.pedidoId, this.consorcioId, basePayload)
        : this.consorciosService.create(this.pedidoId, {
            // codigo: raw.codigo,
            ...basePayload
          } as ConsorcioCreateRequest);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.snackBar.open(
          this.isEdit
            ? 'Consorcio actualizado correctamente.'
            : 'Consorcio creado correctamente.',
          'Cerrar',
          { duration: 3000 }
        );
        this.saved.emit();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        const msg: string = err.error?.message || 'No se pudo guardar el consorcio.';
        this.errorMessage = msg;

        // Validar código duplicado devuelto por el backend
        if (err.status === 409 || msg.toLowerCase().includes('código') || msg.toLowerCase().includes('codigo')) {
          this.form.get('codigo')?.setErrors({ duplicado: true });
          this.form.get('codigo')?.markAsTouched();
        }
      }
    });
  }

  cerrar(): void {
    this.closed.emit();
  }
}