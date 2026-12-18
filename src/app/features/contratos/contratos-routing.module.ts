import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ContratoListComponent } from './pages/contrato-list/contrato-list.component';
import { ContratoFormComponent } from './pages/contrato-form/contrato-form.component';
import { RoleGuard } from 'src/app/core/guards/role.guard';
import { ContratoCreateComponent } from './pages/contrato-create/contrato-create.component';

const routes: Routes = [
  { path: '', component: ContratoListComponent },
  {
    path: 'nuevo',
    component: ContratoCreateComponent,
    canActivate: [RoleGuard],
    data: { roles: ['Admin', 'Administrativo'] }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ContratosRoutingModule { }
