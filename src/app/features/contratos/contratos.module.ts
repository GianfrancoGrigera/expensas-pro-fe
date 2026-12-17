import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ContratosRoutingModule } from './contratos-routing.module';
import { ContratoListComponent } from './pages/contrato-list/contrato-list.component';
import { MaterialModule } from 'src/app/shared/materia.module';
import { ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    ContratoListComponent
  ],
  imports: [
    CommonModule,
    ContratosRoutingModule,
    MaterialModule,
    ReactiveFormsModule
  ]
})
export class ContratosModule { }
