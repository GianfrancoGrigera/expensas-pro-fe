import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  ContratoHistorialItem,
  ContratoUpdateRequest,
} from '../../models/contrato.models';
import { ContratosService } from '../../services/contratos.service';
import { DataService } from 'src/app/core/services/data.service';
import { forkJoin } from 'rxjs';
import {
  CiudadOption,
  SelectOption,
  SelectOptionWithDescription,
} from 'src/app/core/models/options.models';
import { MatDialog } from '@angular/material/dialog';
import { ConfirmDialogComponent } from 'src/app/shared/components/confirm-dialog/confirm-dialog.component';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-contrato-edit-drawer',
  templateUrl: './contrato-edit-drawer.component.html',
  styleUrls: ['./contrato-edit-drawer.component.scss'],
})
export class ContratoEditDrawerComponent implements OnChanges {
  @Input() contratoId: number | null = null;
  @Output() closed = new EventEmitter<void>();
  @Output() saved = new EventEmitter<void>();
  @Input() initialTabIndex = 0; // 0: Datos generales, 1: Pagos, 2: Historial
  @Input() readOnly = false;

  datosGeneralesForm: FormGroup;
  datosPagosForm: FormGroup;
  activeTabIndex = 0;
  loading = false;
  saving = false;
  errorMessage: string | null = null;
  codigoSoloLectura = 0;

  provincias: SelectOption[] = [];
  ciudades: CiudadOption[] = [];
  representantes: SelectOption[] = [];
  condicionesIva: SelectOptionWithDescription[] = [];

  // Propiedades para el historial
  historial: ContratoHistorialItem[] = [];
  historialColumns: string[] = [
    'fechaCambio',
    'usuarioNombre',
    'seccion',
    'campo',
    'valorPrevio',
  ];
  loadingHistorial = false;
  errorHistorial: string | null = null;
  historialCargado = false;
  puedeModificarEstado = false;

  contratoActivo = true;

  constructor(
    private fb: FormBuilder,
    private contratosService: ContratosService,
    private snackBar: MatSnackBar,
    private dataService: DataService,
    private dialog: MatDialog,
    private authService: AuthService,
  ) {
    this.datosGeneralesForm = this.fb.group({
      denominacion: ['', [Validators.required, Validators.maxLength(150)]],
      domicilio: ['', [Validators.required, Validators.maxLength(200)]],
      provinciaId: [null, [Validators.required]],
      ciudadId: [{ value: null, disabled: true }, [Validators.required]],
      codigoPostal: [
        { value: '', disabled: true },
        [Validators.required, Validators.maxLength(20)],
      ],
      telefono: ['', [Validators.required, Validators.maxLength(50)]],
      emailPrincipal: ['', [Validators.required, Validators.email]],
      personaContacto: ['', [Validators.required, Validators.maxLength(100)]],
      usuarioRepresentanteId: [null, [Validators.required]],
      emailAdministrador: ['', [Validators.required, Validators.email]],
      envioBoletaUsuarioFinal: [false],
      condicionIvaId: [null, [Validators.required]],
      cuit: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
    });

    this.datosPagosForm = this.fb.group(
      {
        medioPagoEfectivo: [false],
        medioPagoTransferencia: [false],
        cbu: [''],
        domicilioPuntoPago: [''],
        codigoPostalPuntoPago: [''],
      },
      { validators: this.mediosPagoValidator },
    );

    this.configurarValidacionesCondicionales();
    this.configurarCascadaUbicacion();
    this.puedeModificarEstado = this.authService.hasRole([
      'Admin',
      'Representante',
    ]);
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['contratoId'] && this.contratoId !== null) {
      this.activeTabIndex = this.initialTabIndex ?? 0;
      this.historial = [];
      this.historialCargado = false;
      this.errorHistorial = null;
      this.cargarContrato(this.contratoId);

      if (this.activeTabIndex === 2) {
        this.cargarHistorial();
      }
    }
  }

  onTabChange(index: number): void {
    this.activeTabIndex = index;
    if (index === 2 && !this.historialCargado && this.contratoId !== null) {
      this.cargarHistorial();
    }
  }

  cargarHistorial(): void {
    if (this.contratoId === null) return;

    this.loadingHistorial = true;
    this.errorHistorial = null;

    this.contratosService.getHistorial(this.contratoId).subscribe({
      next: (items) => {
        this.historial = items;
        this.historialCargado = true;
        this.loadingHistorial = false;
      },
      error: () => {
        this.loadingHistorial = false;
        this.errorHistorial =
          'No se pudo cargar el historial de cambios del contrato.';
      },
    });
  }

  private configurarValidacionesCondicionales(): void {
    const cbuCtrl = this.datosPagosForm.get('cbu');
    const domPuntoCtrl = this.datosPagosForm.get('domicilioPuntoPago');
    const cpPuntoCtrl = this.datosPagosForm.get('codigoPostalPuntoPago');

    this.datosPagosForm
      .get('medioPagoTransferencia')
      ?.valueChanges.subscribe((activo: boolean) => {
        if (activo) {
          cbuCtrl?.setValidators([
            Validators.required,
            Validators.pattern(/^\d{22}$/),
          ]);
        } else {
          cbuCtrl?.clearValidators();
          cbuCtrl?.setValue('');
        }
        cbuCtrl?.updateValueAndValidity();
      });

    this.datosPagosForm
      .get('medioPagoEfectivo')
      ?.valueChanges.subscribe((activo: boolean) => {
        if (activo) {
          domPuntoCtrl?.setValidators([
            Validators.required,
            Validators.maxLength(200),
          ]);
          cpPuntoCtrl?.setValidators([
            Validators.required,
            Validators.maxLength(20),
          ]);
        } else {
          domPuntoCtrl?.clearValidators();
          cpPuntoCtrl?.clearValidators();
          domPuntoCtrl?.setValue('');
          cpPuntoCtrl?.setValue('');
        }
        domPuntoCtrl?.updateValueAndValidity();
        cpPuntoCtrl?.updateValueAndValidity();
      });
  }

  private mediosPagoValidator(group: AbstractControl): ValidationErrors | null {
    const efectivo = group.get('medioPagoEfectivo')?.value;
    const transferencia = group.get('medioPagoTransferencia')?.value;
    return efectivo || transferencia ? null : { sinMedioPago: true };
  }

  private cargarContrato(id: number): void {
    this.loading = true;
    this.errorMessage = null;

    forkJoin({
      contrato: this.contratosService.getById(id),
      provincias: this.dataService.getProvincias(),
      representantes: this.dataService.getRepresentantes(),
      condicionesIva: this.dataService.getCondicionesIva(),
    }).subscribe({
      next: ({ contrato, provincias, representantes, condicionesIva }) => {
        this.provincias = provincias;
        this.representantes = representantes;
        this.condicionesIva = condicionesIva;
        this.codigoSoloLectura = contrato.codigo;

        this.contratoActivo = contrato.activo;

        const aplicarPatch = () => {
          const ciudadActual = this.ciudades.find(
            (c) => Number(c.id) === Number(contrato.ciudadId),
          );

          this.datosGeneralesForm.patchValue(
            {
              denominacion: contrato.denominacion,
              domicilio: contrato.domicilio,
              provinciaId: contrato.provinciaId ?? null,
              ciudadId: contrato.ciudadId,
              codigoPostal: ciudadActual?.codigoPostal || '',
              telefono: contrato.telefono,
              emailPrincipal: contrato.emailPrincipal,
              personaContacto: contrato.personaContacto,
              usuarioRepresentanteId: contrato.usuarioRepresentanteId,
              emailAdministrador: contrato.emailAdministrador,
              envioBoletaUsuarioFinal: contrato.envioBoleta,
              condicionIvaId: contrato.condicionIvaId,
              cuit: contrato.cuit,
            },
            { emitEvent: false },
          );

          this.datosPagosForm.patchValue({
            medioPagoEfectivo: contrato.medioPagoEfectivo,
            medioPagoTransferencia: contrato.medioPagoTransferencia,
            cbu: contrato.cbu ?? '',
            domicilioPuntoPago: contrato.domicilioPuntoPago ?? '',
          });

          if (this.readOnly) {
            this.datosGeneralesForm.disable({ emitEvent: false });
            this.datosPagosForm.disable({ emitEvent: false });
          } else {
            this.datosGeneralesForm.enable({ emitEvent: false });
            this.datosPagosForm.enable({ emitEvent: false });
            this.datosGeneralesForm
              .get('codigoPostal')
              ?.disable({ emitEvent: false });
            if (!contrato.provinciaId) {
              this.datosGeneralesForm
                .get('ciudadId')
                ?.disable({ emitEvent: false });
            }
          }

          this.loading = false;
        };

        if (contrato.provinciaId) {
          this.dataService
            .getCiudadesByProvincia(contrato.provinciaId)
            .subscribe({
              next: (ciudades) => {
                this.ciudades = ciudades;
                aplicarPatch();
              },
              error: () => {
                this.loading = false;
                this.errorMessage =
                  'No se pudieron cargar las ciudades del contrato.';
              },
            });
        } else {
          aplicarPatch();
        }
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'No se pudo cargar el contrato para edición.';
      },
    });
  }

  guardar(): void {
    if (this.contratoId === null) return;
    this.errorMessage = null;

    if (this.datosGeneralesForm.invalid) {
      this.datosGeneralesForm.markAllAsTouched();
      this.activeTabIndex = 0;
      return;
    }

    if (this.datosPagosForm.invalid) {
      this.datosPagosForm.markAllAsTouched();
      this.activeTabIndex = 1;
      return;
    }

    const gen = this.datosGeneralesForm.getRawValue();
    const pag = this.datosPagosForm.getRawValue();

    const payload: ContratoUpdateRequest = {
      denominacion: gen.denominacion.trim(),
      domicilio: gen.domicilio.trim(),
      codigoPostal: gen.codigoPostal.trim(),
      ciudadId: Number(gen.ciudadId),
      telefono: gen.telefono.trim(),
      emailPrincipal: gen.emailPrincipal.trim(),
      personaContacto: gen.personaContacto.trim(),
      usuarioRepresentanteId: Number(gen.usuarioRepresentanteId),
      emailAdministrador: gen.emailAdministrador.trim(),
      envioBoletaUsuarioFinal: Boolean(gen.envioBoletaUsuarioFinal),
      condicionIvaId: Number(gen.condicionIvaId),
      cuit: gen.cuit.trim(),
      medioPagoEfectivo: Boolean(pag.medioPagoEfectivo),
      medioPagoTransferencia: Boolean(pag.medioPagoTransferencia),
      cbu: pag.medioPagoTransferencia ? pag.cbu?.trim() || null : null,
      domicilioPuntoPago: pag.medioPagoEfectivo
        ? pag.domicilioPuntoPago?.trim() || null
        : null,
    };

    this.saving = true;

    this.contratosService.update(this.contratoId, payload).subscribe({
      next: () => {
        this.saving = false;
        this.snackBar.open(
          'Cambios guardados y registrados en el historial.',
          'Cerrar',
          {
            duration: 3000,
          },
        );
        this.saved.emit();
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage =
          err.error?.message || 'No se pudieron guardar los cambios.';
      },
    });
  }

  cerrar(): void {
    this.closed.emit();
  }

  private configurarCascadaUbicacion(): void {
    const ciudadCtrl = this.datosGeneralesForm.get('ciudadId');
    const cpCtrl = this.datosGeneralesForm.get('codigoPostal');

    this.datosGeneralesForm
      .get('provinciaId')
      ?.valueChanges.subscribe((provinciaId: number | null) => {
        this.ciudades = [];
        ciudadCtrl?.setValue(null, { emitEvent: false });
        cpCtrl?.setValue('');

        if (provinciaId) {
          ciudadCtrl?.enable({ emitEvent: false });
          this.dataService.getCiudadesByProvincia(provinciaId).subscribe({
            next: (ciudades) => (this.ciudades = ciudades),
            error: () =>
              (this.errorMessage =
                'No se pudieron cargar las ciudades de la provincia.'),
          });
        } else {
          ciudadCtrl?.disable({ emitEvent: false });
        }
      });

    ciudadCtrl?.valueChanges.subscribe((ciudadId: number | null) => {
      const ciudad = this.ciudades.find(
        (c) => Number(c.id) === Number(ciudadId),
      );
      cpCtrl?.setValue(ciudad?.codigoPostal ?? '');
    });
  }

  desactivarContrato(): void {
    if (this.contratoId === null || !this.contratoActivo) return;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Desactivar contrato',
        mensaje: `¿Estás seguro de que querés desactivar el contrato ${this.codigoSoloLectura}?`,
        textoConfirmar: 'Aceptar',
        textoCancelar: 'Cancelar',
      },
    });

    dialogRef.afterClosed().subscribe((confirmado: boolean) => {
      if (!confirmado || this.contratoId === null) return;

      this.saving = true;
      this.errorMessage = null;

      this.contratosService.desactivar(this.contratoId).subscribe({
        next: (res) => {
          this.saving = false;
          this.contratoActivo = false;
          this.snackBar.open(
            res?.message || 'Contrato desactivado correctamente.',
            'Cerrar',
            { duration: 3000 },
          );
          this.saved.emit();
        },
        error: (err: HttpErrorResponse) => {
          this.saving = false;
          this.errorMessage =
            err.error?.message || 'No se pudo desactivar el contrato.';
        },
      });
    });
  }

  activarContrato(): void {
    if (this.contratoId === null || this.contratoActivo) return;

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '420px',
      data: {
        titulo: 'Activar contrato',
        mensaje: `¿Estás seguro de que querés activar el contrato ${this.codigoSoloLectura}?`,
        textoConfirmar: 'Aceptar',
        textoCancelar: 'Cancelar',
      },
    });

    dialogRef.afterClosed().subscribe((confirmado: boolean) => {
      if (!confirmado || this.contratoId === null) return;

      this.saving = true;
      this.errorMessage = null;

      this.contratosService.activar(this.contratoId).subscribe({
        next: (res) => {
          this.saving = false;
          this.contratoActivo = true;
          this.snackBar.open(
            res?.message || 'Contrato activado correctamente.',
            'Cerrar',
            { duration: 3000 },
          );
          this.saved.emit();
        },
        error: (err: HttpErrorResponse) => {
          this.saving = false;
          this.errorMessage =
            err.error?.message || 'No se pudo activar el contrato.';
        },
      });
    });
  }

  soloNumeros(event: Event, controlName: string): void {
    const input = event.target as HTMLInputElement;
    const valorLimpio = input.value.replace(/\D/g, '');
    if (input.value !== valorLimpio) {
      input.value = valorLimpio;
      this.datosGeneralesForm.get(controlName)?.setValue(valorLimpio);
    }
  }
}
