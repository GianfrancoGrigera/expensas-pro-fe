import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { RecuperarPasswordComponent } from './features/auth/recuperar-password/recuperar-password.component';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { DeudaProcesadaComponent } from './features/reportes/deuda-procesada/deuda-procesada.component';

// Descomentá e importá cada componente/layout a medida que los vayas creando:
// import { MainLayoutComponent } from './layout/main-layout/main-layout.component';

const routes: Routes = [
  // Rutas públicas
  { path: 'login', component: LoginComponent },
  { path: 'recuperar-password', component: RecuperarPasswordComponent },

  // Rutas protegidas (requieren autenticación)
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'contratos',
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Representante', 'Administrativo'] },
        loadChildren: () => import('./features/contratos/contratos.module').then(m => m.ContratosModule)
      },
      {
        path: 'pedidos',
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Representante', 'Administrativo'] },
        loadChildren: () => import('./features/pedidos/pedidos.module').then(m => m.PedidosModule)
      },
      {
        path: 'pedidos/:pedidoId/consorcios',
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Representante', 'Administrativo'] },
        loadChildren: () =>
          import('./features/consorcios/consorcios.module').then(m => m.ConsorciosModule)
      },
      {
        path: 'reportes',
        canActivate: [RoleGuard],
        data: { roles: ['Admin', 'Representante', 'Administrativo'] },
        loadChildren: () =>
          import('./features/reportes/reportes.module').then(m => m.ReportesModule)
      },
      // {
      //   path: 'reportes',
      //   canActivate: [RoleGuard],
      //   data: { roles: ['Admin', 'Administrativo'] }, // Exclusivo Admin y Administrativo,
      //   // loadChildren: () => import('./features/reportes/reportes.module').then(m => m.ReportesModule)
      // },
      {
        path: 'usuarios',
        canActivate: [RoleGuard],
        data: { roles: ['Admin'] },
        loadChildren: () =>
          import('./features/usuarios/usuarios.module').then(m => m.UsuariosModule)
      },
      {
        path: '',
        redirectTo: 'contratos',
        pathMatch: 'full'
      }
    ]
  },

  // Cualquier ruta inexistente redirige a contratos (si no está logueado, AuthGuard lo manda a login)
  { path: '**', redirectTo: 'contratos' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
