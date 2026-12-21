import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ConsorciosRoutingModule } from './consorcios-routing.module';
import { ConsorcioListComponent } from './pages/consorcio-list/consorcio-list.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/shared/material.module';
import { ConsorcioDrawerComponent } from './components/consorcio-drawer/consorcio-drawer.component';
import { ConsorcioHistorialDrawerComponent } from './components/consorcio-historial-drawer/consorcio-historial-drawer.component';
import { CargarExpensasDialogComponent } from './components/cargar-expensas-dialog/cargar-expensas-dialog.component';


@NgModule({
  declarations: [
    ConsorcioListComponent,
    ConsorcioDrawerComponent,
    ConsorcioHistorialDrawerComponent,
    CargarExpensasDialogComponent
  ],
  imports: [
    CommonModule,
    ConsorciosRoutingModule,
    MaterialModule,
    ReactiveFormsModule,
    FormsModule
  ]
})
export class ConsorciosModule { }
