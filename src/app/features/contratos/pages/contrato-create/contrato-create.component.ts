import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, ViewChild } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ContratoCreateRequest } from '../../models/contrato.models';
import { ContratosService } from '../../services/contratos.service';
import { MatStepper } from '@angular/material/stepper';
import { DataService } from 'src/app/core/services/data.service';
import { forkJoin } from 'rxjs';
import {
  CiudadOption,
  SelectOption,
  SelectOptionWithDescription,
} from 'src/app/core/models/options.models';

@Component({
  selector: 'app-contrato-create',
  templateUrl: './contrato-create.component.html',
  styleUrls: ['./contrato-create.component.scss'],
})
export class ContratoCreateComponent implements OnInit {
  @ViewChild('stepper') stepper?: MatStepper;

  datosGeneralesForm: FormGroup;
  datosPagosForm: FormGroup;
  saving = false;
  errorMessage: string | null = null;

  // Reemplazar con llamadas a tus endpoints de catálogos si ya los tenés
  ciudades: CiudadOption[] = [];
  representantes: SelectOption[] = [];
  condicionesIva: SelectOptionWithDescription[] = [];
  provincias: SelectOption[] = [];

  constructor(
    private fb: FormBuilder,
    private contratosService: ContratosService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dataService: DataService,
  ) {
    this.datosGeneralesForm = this.fb.group({
      codigo: [
        '',
        [
          Validators.required,
          Validators.pattern(/^\d+$/),
          Validators.min(1),
          Validators.maxLength(4),
        ],
      ],
      denominacion: ['', [Validators.required, Validators.maxLength(150)]],
      domicilio: ['', [Validators.required, Validators.maxLength(200)]],
      provinciaId: [null, [Validators.required]],
      ciudadId: [{ value: null, disabled: true }, [Validators.required]],
      codigoPostal: [
        { value: '', disabled: true },
        [Validators.required, Validators.maxLength(20)],
      ],
      telefono: ['', [Validators.required, Validators.pattern(/^\d+$/), Validators.maxLength(20)]],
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
  }

  ngOnInit(): void {
    this.configurarValidacionesCondicionales();
    this.configurarCascadaUbicacion();
    this.cargarDatosReferencias();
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

  avanzarASeccionPagos(): void {
    if (this.datosGeneralesForm.invalid) {
      this.datosGeneralesForm.markAllAsTouched();
      return;
    }
    this.stepper?.next();
  }

  onSubmit(): void {
    this.errorMessage = null;

    if (this.datosGeneralesForm.invalid) {
      this.datosGeneralesForm.markAllAsTouched();
      if (this.stepper) this.stepper.selectedIndex = 0;
      return;
    }

    if (this.datosPagosForm.invalid) {
      this.datosPagosForm.markAllAsTouched();
      return;
    }

    const gen = this.datosGeneralesForm.getRawValue();
    const pag = this.datosPagosForm.getRawValue();

    const payload: ContratoCreateRequest = {
      codigo: gen.codigo.trim(),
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

    this.contratosService.create(payload).subscribe({
      next: () => {
        this.saving = false;
        this.snackBar.open(
          'Contrato creado correctamente. Se generó el pedido inicial en estado Pendiente.',
          'Cerrar',
          { duration: 3500 },
        );
        this.router.navigate(['/contratos']);
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        const msg: string =
          err.error?.message || 'Ocurrió un error al crear el contrato.';
        this.errorMessage = msg;

        // Si el backend informa código duplicado (409 Conflict o mensaje), volvemos a la sección 1 y resaltamos el campo
        if (
          err.status === 409 ||
          msg.toLowerCase().includes('código') ||
          msg.toLowerCase().includes('codigo')
        ) {
          this.datosGeneralesForm.get('codigo')?.setErrors({ duplicado: true });
          this.datosGeneralesForm.get('codigo')?.markAsTouched();
          if (this.stepper) this.stepper.selectedIndex = 0;
        }
      },
    });
  }

  cancelar(): void {
    this.router.navigate(['/contratos']);
  }

  private cargarDatosReferencias(): void {
    forkJoin({
      provincias: this.dataService.getProvincias(),
      representantes: this.dataService.getRepresentantes(),
      condicionesIva: this.dataService.getCondicionesIva(),
    }).subscribe({
      next: ({ provincias, representantes, condicionesIva }) => {
        this.provincias = provincias;
        this.representantes = representantes;
        this.condicionesIva = condicionesIva;
      },
      error: () => {
        this.errorMessage =
          'No se pudieron cargar los catálogos del formulario.';
      },
    });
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
      const ciudad = this.ciudades.find((c) => c.id === ciudadId);
      cpCtrl?.setValue(ciudad?.codigoPostal ?? '');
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
