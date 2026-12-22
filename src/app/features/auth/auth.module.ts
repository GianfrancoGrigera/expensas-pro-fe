import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginComponent } from './login/login.component';
import { RecuperarPasswordComponent } from './recuperar-password/recuperar-password.component';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

// Angular Material
import { MaterialModule } from 'src/app/shared/material.module';
import { CambiarPasswordDialogComponent } from './cambiar-password-dialog/cambiar-password-dialog.component';



@NgModule({
  declarations: [
    LoginComponent,
    RecuperarPasswordComponent,
    CambiarPasswordDialogComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MaterialModule
  ]
})
export class AuthModule { }
