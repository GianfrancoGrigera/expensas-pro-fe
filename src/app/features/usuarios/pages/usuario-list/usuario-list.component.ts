import { Component, OnInit } from '@angular/core';
import { UsuarioListItem } from '../../models/usuario.models';
import { FormBuilder, FormGroup } from '@angular/forms';
import { UsuariosService } from '../../services/usuarios.service';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { PageEvent } from '@angular/material/paginator';
import { UsuarioFormDialogComponent } from '../../components/usuario-form-dialog/usuario-form-dialog.component';

@Component({
  selector: 'app-usuario-list',
  templateUrl: './usuario-list.component.html',
  styleUrls: ['./usuario-list.component.scss']
})
export class UsuarioListComponent implements OnInit {
  displayedColumns: string[] = ['nombreCompleto', 'email', 'rol', 'activo', 'acciones'];
  usuarios: UsuarioListItem[] = [];
  total = 0;
  page = 1;
  pageSize = 10;
  loading = false;
  filterForm: FormGroup;

  constructor(
    private usuariosService: UsuariosService,
    private fb: FormBuilder,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.filterForm = this.fb.group({
      search: [''],
      activo: ['']
    });
  }

  ngOnInit(): void {
    this.cargarUsuarios();
    this.filterForm.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged())
      .subscribe(() => {
        this.page = 1;
        this.cargarUsuarios();
      });
  }

  cargarUsuarios(): void {
    this.loading = true;
    const { search, activo } = this.filterForm.value;

    this.usuariosService
      .getUsuarios({ search, activo, page: this.page, pageSize: this.pageSize })
      .subscribe({
        next: res => {
          this.usuarios = res.items;
          this.total = res.total;
          this.loading = false;
        },
        error: () => (this.loading = false)
      });
  }

  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.cargarUsuarios();
  }

  abrirAlta(): void {
    const ref = this.dialog.open(UsuarioFormDialogComponent, { width: '500px', data: {} });
    ref.afterClosed().subscribe(result => {
      if (result) {
        this.snackBar.open('Usuario creado y credenciales enviadas por email.', 'Cerrar', { duration: 3500 });
        this.cargarUsuarios();
      }
    });
  }

  abrirEdicion(usuario: UsuarioListItem): void {
    const ref = this.dialog.open(UsuarioFormDialogComponent, { width: '500px', data: { usuario } });
    ref.afterClosed().subscribe(result => {
      if (result) {
        this.snackBar.open('Usuario actualizado correctamente.', 'Cerrar', { duration: 3000 });
        this.cargarUsuarios();
      }
    });
  }

  alternarEstado(usuario: UsuarioListItem): void {
    const accion$ = usuario.activo
      ? this.usuariosService.desactivar(usuario.id)
      : this.usuariosService.activar(usuario.id);

    accion$.subscribe({
      next: () => {
        this.snackBar.open(
          usuario.activo ? 'Usuario desactivado.' : 'Usuario reactivado.',
          'Cerrar',
          { duration: 3000 }
        );
        this.cargarUsuarios();
      }
    });
  }
}