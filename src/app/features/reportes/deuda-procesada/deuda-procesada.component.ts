import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { DeudaProcesadaItem } from '../models/deuda-procesada.models';
import { ReportesService } from '../services/reportes.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-deuda-procesada',
  templateUrl: './deuda-procesada.component.html',
  styleUrls: ['./deuda-procesada.component.scss']
})
export class DeudaProcesadaComponent implements OnInit {
  filtroForm: FormGroup;
  displayedColumns: string[] = [
    'fechaProcesamiento',
    'codigoContrato',
    'codigoConsorcio',
    'totalDeuda',
    'registrosProcesados',
    'fechaVigencia',
    'estado'
  ];

  items: DeudaProcesadaItem[] = [];
  loading = false;

  constructor(
    private fb: FormBuilder,
    private reportesService: ReportesService,
    private snackBar: MatSnackBar
  ) {
    this.filtroForm = this.fb.group({
      fechaDesde: [null],
      fechaHasta: [null],
      estado: [''],
      codigoContrato: [''],
      codigoConsorcio: [null]
    });
  }

  ngOnInit(): void {
    this.buscar();
  }

  buscar(): void {
    this.loading = true;
    const valores = this.filtroForm.getRawValue();

    this.reportesService
      .getDeudaProcesada({
        fechaDesde: valores.fechaDesde,
        fechaHasta: valores.fechaHasta,
        estado: valores.estado,
        codigoContrato: valores.codigoContrato,
        codigoConsorcio:
          valores.codigoConsorcio === '' ? null : valores.codigoConsorcio
      })
      .subscribe({
        next: data => {
          this.items = data;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.snackBar.open(
            'Error al obtener el reporte de deuda procesada.',
            'Cerrar',
            { duration: 3500 }
          );
        }
      });
  }

  limpiar(): void {
    this.filtroForm.reset({
      fechaDesde: null,
      fechaHasta: null,
      estado: '',
      codigoContrato: '',
      codigoConsorcio: null
    });
    this.buscar();
  }

  soloNumerosPositivos(event: Event, controlName: string): void {
  const input = event.target as HTMLInputElement;
  const valorLimpio = input.value
    .replace(/\D/g, '')
    .replace(/^0+/, '')
    .slice(0, 4);

  if (input.value !== valorLimpio) {
    input.value = valorLimpio;
    this.filtroForm.get(controlName)?.setValue(valorLimpio);
  }
}
}