import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ConsorcioListComponent } from './pages/consorcio-list/consorcio-list.component';

const routes: Routes = [
  { path: '', component: ConsorcioListComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ConsorciosRoutingModule { }
