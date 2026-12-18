import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ContratosRoutingModule } from './contratos-routing.module';
import { ContratoListComponent } from './pages/contrato-list/contrato-list.component';
import { MaterialModule } from 'src/app/shared/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { ContratoFormComponent } from './pages/contrato-form/contrato-form.component';
import { ContratoCreateComponent } from './pages/contrato-create/contrato-create.component';
import { ContratoEditDrawerComponent } from './components/contrato-edit-drawer/contrato-edit-drawer.component';


@NgModule({
  declarations: [
    ContratoListComponent,
    ContratoFormComponent,
    ContratoCreateComponent,
    ContratoEditDrawerComponent
  ],
  imports: [
    CommonModule,
    ContratosRoutingModule,
    MaterialModule,
    ReactiveFormsModule
  ]
})
export class ContratosModule { }
