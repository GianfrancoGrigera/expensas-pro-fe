import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DeudaProcesadaComponent } from './deuda-procesada/deuda-procesada.component';

const routes: Routes = [
  { path: 'deuda-procesada', component: DeudaProcesadaComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ReportesRoutingModule { }
