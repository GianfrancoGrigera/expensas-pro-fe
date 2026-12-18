import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserRole } from 'src/app/core/models/auth.models';
import { UsuariosService } from '../../services/usuarios.service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { UsuarioListItem } from '../../models/usuario.models';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-usuario-form-dialog',
  templateUrl: './usuario-form-dialog.component.html',
  styleUrls: ['./usuario-form-dialog.component.scss']
})
export class UsuarioFormDialogComponent {
  form: FormGroup;
  isEditMode: boolean;
  hidePassword = true;
  saving = false;
  errorMessage: string | null = null;
  readonly roles: UserRole[] = ['Admin', 'Representante', 'Administrativo'];

  constructor(
    private fb: FormBuilder,
    private usuariosService: UsuariosService,
    private dialogRef: MatDialogRef<UsuarioFormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { usuario?: UsuarioListItem }
  ) {
    this.isEditMode = !!data?.usuario;

    this.form = this.fb.group({
      nombre: [data?.usuario?.nombre ?? '', [Validators.required, Validators.maxLength(100)]],
      apellido: [data?.usuario?.apellido ?? '', [Validators.required, Validators.maxLength(100)]],
      email: [data?.usuario?.email ?? '', [Validators.required, Validators.email, Validators.maxLength(150)]],
      rol: [data?.usuario?.rol ?? 'Administrativo', [Validators.required]],
      ...(this.isEditMode ? {} : { password: ['', [Validators.required, Validators.minLength(6)]] })
    });
  }

  guardar(): void {
    this.errorMessage = null;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving = true;
    const raw = this.form.value;

    const request$ = this.isEditMode && this.data.usuario
      ? this.usuariosService.update(this.data.usuario.id, {
          nombre: raw.nombre.trim(),
          apellido: raw.apellido.trim(),
          email: raw.email.trim(),
          rol: raw.rol
        })
      : this.usuariosService.create({
          nombre: raw.nombre.trim(),
          apellido: raw.apellido.trim(),
          email: raw.email.trim(),
          password: raw.password,
          rol: raw.rol
        });

    request$.subscribe({
      next: res => {
        this.saving = false;
        this.dialogRef.close(res);
      },
      error: (err: HttpErrorResponse) => {
        this.saving = false;
        this.errorMessage = err.error?.message || 'No se pudo guardar el usuario.';
      }
    });
  }

  cancelar(): void {
    this.dialogRef.close();
  }
}