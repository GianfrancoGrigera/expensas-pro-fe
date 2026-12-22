import { Component, OnInit, ViewChild } from '@angular/core';
import { UserRole } from 'src/app/core/models/auth.models';
import { MatMenuTrigger } from '@angular/material/menu';
import { AuthService } from 'src/app/core/services/auth.service';
import { MatDialog } from '@angular/material/dialog';
import { CambiarPasswordDialogComponent } from 'src/app/features/auth/cambiar-password-dialog/cambiar-password-dialog.component';
import { MatSnackBar } from '@angular/material/snack-bar';

interface MenuItem {
  label: string;
  icon: string;
  route: string;
  roles: UserRole[];
}

@Component({
  selector: 'app-main-layout',
  templateUrl: './main-layout.component.html',
  styleUrls: ['./main-layout.component.scss']
})
export class MainLayoutComponent implements OnInit {
  @ViewChild('notifMenuTrigger') notifMenuTrigger?: MatMenuTrigger;

  readonly allMenuItems: MenuItem[] = [
    {
      label: 'Contratos',
      icon: 'description',
      route: '/contratos',
      roles: ['Admin', 'Representante', 'Administrativo']
    },
    {
      label: 'Pedidos',
      icon: 'assignment',
      route: '/pedidos',
      roles: ['Admin', 'Representante', 'Administrativo']
    },
    {
      label: 'Reportes',
      icon: 'bar_chart',
      route: '/reportes/deuda-procesada',
      roles: ['Admin', 'Administrativo']
    },
    {
      label: 'Usuarios',
      icon: 'manage_accounts',
      route: '/usuarios',
      roles: ['Admin']
    }
  ];

  menuItems: MenuItem[] = [];
  userName = '';
  userRole: UserRole | null = null;

  constructor(
    private authService: AuthService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const session = this.authService.currentSession;
    this.userName = session?.nombreCompleto ?? 'Usuario';
    this.userRole = session?.rol ?? null;

    this.menuItems = this.allMenuItems.filter(item =>
      this.authService.hasRole(item.roles)
    );
  }

  logout(): void {
    this.authService.logout(true);
  }

  abrirModalCambiarPassword(): void {
    const ref = this.dialog.open(CambiarPasswordDialogComponent, {
      width: '420px',
      disableClose: false,
    });

    ref.afterClosed().subscribe((ok) => {
      if (ok) {
        this.snackBar.open('Contraseña actualizada correctamente.', 'Cerrar', {
          duration: 4000,
          horizontalPosition: 'center',
          verticalPosition: 'bottom',
          panelClass: ['snackbar-success']
        });
      }
    });
  }
}
