import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ConsorciosRoutingModule } from './consorcios-routing.module';
import { ConsorcioListComponent } from './pages/consorcio-list/consorcio-list.component';
import { ReactiveFormsModule } from '@angular/forms';
import { MaterialModule } from 'src/app/shared/material.module';
import { ConsorcioDrawerComponent } from './components/consorcio-drawer/consorcio-drawer.component';


@NgModule({
  declarations: [
    ConsorcioListComponent,
    ConsorcioDrawerComponent
  ],
  imports: [
    CommonModule,
    ConsorciosRoutingModule,
    MaterialModule,
    ReactiveFormsModule
  ]
})
export class ConsorciosModule { }
