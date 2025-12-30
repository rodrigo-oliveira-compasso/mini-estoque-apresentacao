import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { HistoricoComponent } from './components/historico/historico.component';
import { SharedModule } from '../shared/shared.module';

const routes: Routes = [
  { path: '', component: HistoricoComponent },
];

@NgModule({
  declarations: [
    HistoricoComponent
  ],
  imports: [
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class HistoricoModule { }
