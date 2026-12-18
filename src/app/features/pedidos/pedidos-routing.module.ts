import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PedidoListComponent } from './pages/pedido-list/pedido-list.component';
import { PedidoHistorialComponent } from './pages/pedido-historial/pedido-historial.component';

const routes: Routes = [
  { path: '', component: PedidoListComponent },
  { path: ':id/historial', component: PedidoHistorialComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PedidosRoutingModule { }
