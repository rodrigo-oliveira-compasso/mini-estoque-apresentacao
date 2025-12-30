import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { MovimentarEstoqueComponent } from './components/movimentar-estoque/movimentar-estoque.component';

const routes: Routes = [
  { path: '', component: MovimentarEstoqueComponent },
];

@NgModule({
  declarations: [
    MovimentarEstoqueComponent
  ],
  imports: [
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class MovimentacoesModule { }