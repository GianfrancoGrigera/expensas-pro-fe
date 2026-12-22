import { Component } from '@angular/core';
import { AbstractControl, FormBuilder, ValidationErrors, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { AuthService } from 'src/app/core/services/auth.service';

@Component({
  selector: 'app-cambiar-password-dialog',
  templateUrl: './cambiar-password-dialog.component.html',
  styleUrls: ['./cambiar-password-dialog.component.scss']
})
export class CambiarPasswordDialogComponent {
  ocultarActual = true;
  ocultarNueva = true;
  ocultarConfirmar = true;
  cargando = false;
  erroresBackend: string[] = [];

  form = this.fb.group(
    {
      passwordActual: ['', [Validators.required]],
      passwordNueva: ['', [Validators.required, Validators.minLength(6)]],
      confirmarPassword: ['', [Validators.required]],
    },
    { validators: this.passwordsCoinciden }
  );

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private dialogRef: MatDialogRef<CambiarPasswordDialogComponent>
  ) {}

  private passwordsCoinciden(group: AbstractControl): ValidationErrors | null {
    const nueva = group.get('passwordNueva')?.value;
    const confirmar = group.get('confirmarPassword')?.value;
    return nueva && confirmar && nueva !== confirmar ? { noCoinciden: true } : null;
  }

  guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.cargando = true;
    this.erroresBackend = [];

    const payload = {
      passwordActual: this.form.value.passwordActual!,
      passwordNueva: this.form.value.passwordNueva!,
      confirmarPassword: this.form.value.confirmarPassword!,
    };

    this.authService.cambiarPassword(payload).subscribe({
      next: () => {
        this.cargando = false;
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.cargando = false;
        this.erroresBackend = err.error?.errores ?? ['Ocurrió un error al cambiar la contraseña.'];
      },
    });
  }

  cancelar(): void {
    this.dialogRef.close(false);
  }
}