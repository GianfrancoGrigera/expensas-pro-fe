import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PedidosRoutingModule } from './pedidos-routing.module';
import { PedidoListComponent } from './pages/pedido-list/pedido-list.component';
import { ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/shared/material.module';
import { PedidoHistorialComponent } from './pages/pedido-historial/pedido-historial.component';


@NgModule({
  declarations: [
    PedidoListComponent,
    PedidoHistorialComponent
  ],
  imports: [
    CommonModule,
    PedidosRoutingModule,
    ReactiveFormsModule,
    MaterialModule
  ]
})
export class PedidosModule { }
