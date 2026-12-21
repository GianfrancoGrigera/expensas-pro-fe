import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ConsorciosService } from '../../services/consorcios.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-cargar-expensas-dialog',
  templateUrl: './cargar-expensas-dialog.component.html',
  styleUrls: ['./cargar-expensas-dialog.component.scss']
})
export class CargarExpensasDialogComponent {
  archivoSeleccionado: File | null = null;
  esConvenioCuotas = false;
  procesando = false;
  errores: string[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { consorcioId: number; consorcioNombre: string },
    private dialogRef: MatDialogRef<CargarExpensasDialogComponent>,
    private consorciosService: ConsorciosService
  ) {}

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.archivoSeleccionado = input.files?.[0] ?? null;
    this.errores = [];
  }

  confirmar(): void {
    if (!this.archivoSeleccionado) return;

    this.procesando = true;
    this.errores = [];

    this.consorciosService
      .cargarExpensas(this.data.consorcioId, this.archivoSeleccionado, this.esConvenioCuotas)
      .subscribe({
        next: res => {
          this.procesando = false;
          this.dialogRef.close(res);
        },
        error: (err: HttpErrorResponse) => {
          this.procesando = false;
          this.errores = err.error?.errores ?? [err.error?.mensaje || 'Error al procesar el archivo.'];
        }
      });
  }
}