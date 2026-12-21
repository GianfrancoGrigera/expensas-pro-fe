import { Component, OnInit, ViewChild } from '@angular/core';
import { UserRole } from 'src/app/core/models/auth.models';
import { MatMenuTrigger } from '@angular/material/menu';
import { AuthService } from 'src/app/core/services/auth.service';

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
    // {
    //   label: 'Consorcios',
    //   icon: 'apartment',
    //   route: '/consorcios',
    //   roles: ['Admin', 'Representante', 'Administrativo']
    // },
    {
      label: 'Gestiones',
      icon: 'support_agent',
      route: '/gestiones',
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

  // Estado de notificaciones (scroll infinito)
  // notificaciones: NotificacionResponse[] = [];
  // totalNoLeidas = 0;
  // page = 1;
  // readonly pageSize = 10;
  // tieneMas = false;
  // loadingNotif = false;

  constructor(
    private authService: AuthService,
    // private notificacionService: NotificacionService
  ) {}

  ngOnInit(): void {
    const session = this.authService.currentSession;
    this.userName = session?.nombreCompleto ?? 'Usuario';
    this.userRole = session?.rol ?? null;

    this.menuItems = this.allMenuItems.filter(item =>
      this.authService.hasRole(item.roles)
    );

    // Carga inicial de las 10 recientes y del contador de no leídas
    // this.cargarNotificaciones(true);
  }

  onAbrirNotificaciones(): void {
    // Refresca la primera página al abrir la campana
    // this.cargarNotificaciones(true);
  }

  // cargarNotificaciones(reset = false): void {
  //   if (this.loadingNotif) return;

  //   if (reset) {
  //     this.page = 1;
  //     this.tieneMas = false;
  //   }

  //   this.loadingNotif = true;

  //   this.notificacionService.getMisNotificaciones(this.page, this.pageSize).subscribe({
  //     next: res => {
  //       this.notificaciones = reset
  //         ? res.items
  //         : [...this.notificaciones, ...res.items];
  //       this.totalNoLeidas = res.totalNoLeidas;
  //       this.tieneMas = res.tieneMas;
  //       this.loadingNotif = false;
  //     },
  //     error: () => {
  //       this.loadingNotif = false;
  //     }
  //   });
  // }

  // onNotificacionesScroll(event: Event): void {
  //   const target = event.target as HTMLElement;
  //   const cercaDelFinal = target.scrollTop + target.clientHeight >= target.scrollHeight - 24;

  //   if (cercaDelFinal && this.tieneMas && !this.loadingNotif) {
  //     this.page++;
  //     this.cargarNotificaciones(false);
  //   }
  // }

  // marcarComoLeida(notif: NotificacionResponse, event: Event): void {
  //   event.stopPropagation(); // Evita que se cierre el menú al leer una notificación

  //   if (notif.leida) return;

  //   this.notificacionService.marcarComoLeida(notif.id).subscribe({
  //     next: () => {
  //       notif.leida = true;
  //       if (this.totalNoLeidas > 0) {
  //         this.totalNoLeidas--;
  //       }
  //     }
  //   });
  // }

  // cerrarNotificaciones(): void {
  //   this.notifMenuTrigger?.closeMenu();
  // }

  logout(): void {
    this.authService.logout(true);
  }
}
