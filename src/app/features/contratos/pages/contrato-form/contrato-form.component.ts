import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ContratosService } from '../../services/contratos.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpErrorResponse } from '@angular/common/http';
import { ContratoCreateRequest, ContratoUpdateRequest } from '../../models/contrato.models';

@Component({
  selector: 'app-contrato-form',
  templateUrl: './contrato-form.component.html',
  styleUrls: ['./contrato-form.component.scss'],
})
export class ContratoFormComponent implements OnInit {
  form: FormGroup;
  isEditMode = false;
  contratoId: number | null = null;
  loading = false;
  saving = false;
  errorMessage: string | null = null;

  readonly estados: string[] = ['Activo', 'Vencido', 'Suspendido'];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private contratosService: ContratosService,
    private snackBar: MatSnackBar,
  ) {
    this.form = this.fb.group(
      {
        numeroContrato: ['', [Validators.required, Validators.maxLength(50)]],
        cliente: ['', [Validators.required, Validators.maxLength(150)]],
        estado: ['Activo', [Validators.required]],
        fechaInicio: [null, [Validators.required]],
        fechaFin: [null],
        observaciones: ['', [Validators.maxLength(500)]],
      },
      { validators: this.rangoFechasValidator },
    );
  }

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEditMode = true;
      this.contratoId = Number(idParam);
      this.cargarContrato(this.contratoId);
    }
  }

  private cargarContrato(id: number): void {
    this.loading = true;
    this.errorMessage = null;

    this.contratosService.getById(id).subscribe({
      next: (contrato) => {
        this.form.patchValue({
          codigo: contrato.codigo,
          denominacion: contrato.denominacion,
          estado: contrato.activo,
        });
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'No se pudo cargar la información del contrato.';
      },
    });
  }

  onSubmit(): void {
    this.errorMessage = null;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // getRawValue() es útil por si en modo edición dejás el campo 'codigo' deshabilitado
    const raw = this.form.getRawValue();

    const basePayload: ContratoUpdateRequest = {
      denominacion: raw.denominacion.trim(),
      domicilio: raw.domicilio.trim(),
      codigoPostal: raw.codigoPostal.trim(),
      ciudadId: Number(raw.ciudadId),
      telefono: raw.telefono.trim(),
      emailPrincipal: raw.emailPrincipal.trim(),
      personaContacto: raw.personaContacto.trim(),
      usuarioRepresentanteId: Number(raw.usuarioRepresentanteId),
      emailAdministrador: raw.emailAdministrador.trim(),
      envioBoletaUsuarioFinal: Boolean(raw.envioBoletaUsuarioFinal),
      condicionIvaId: Number(raw.condicionIvaId),
      cuit: raw.cuit.trim(),
      medioPagoEfectivo: Boolean(raw.medioPagoEfectivo),
      medioPagoTransferencia: Boolean(raw.medioPagoTransferencia),
      cbu: raw.cbu?.trim() || null,
      domicilioPuntoPago: raw.domicilioPuntoPago?.trim() || null,
    };

    this.saving = true;

    const request$ =
      this.isEditMode && this.contratoId !== null
        ? this.contratosService.update(this.contratoId, basePayload)
        : this.contratosService.create({
            codigo: raw.codigo.trim(),
            ...basePayload,
          } as ContratoCreateRequest);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.snackBar.open(
          this.isEditMode
            ? 'Contrato actualizado correctamente.'
            : 'Contrato creado correctamente.',
          'Cerrar',
          { duration: 3000 },
        );
        this.router.navigate(['/contratos']);
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage =
          err.error?.message || 'Ocurrió un error al guardar el contrato.';
      },
    });
  }

  cancelar(): void {
    this.router.navigate(['/contratos']);
  }

  private toIsoDate(value: Date | string | null): string | null {
    if (!value) return null;
    const date = value instanceof Date ? value : new Date(value);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private rangoFechasValidator(
    group: AbstractControl,
  ): ValidationErrors | null {
    const inicio = group.get('fechaInicio')?.value;
    const fin = group.get('fechaFin')?.value;

    if (!inicio || !fin) return null;

    const dInicio = new Date(inicio).getTime();
    const dFin = new Date(fin).getTime();

    return dFin < dInicio ? { rangoFechasInvalido: true } : null;
  }
}
