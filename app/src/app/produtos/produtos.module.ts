import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { SharedModule } from '../shared/shared.module';
import { ProdutosListComponent } from './components/produtos-list/produtos-list.component';
import { ProdutoFormComponent } from './components/produto-form/produto-form.component';

const routes: Routes = [
  { path: '', component: ProdutosListComponent },
  { path: 'novo', component: ProdutoFormComponent },
  { path: ':id/editar', component: ProdutoFormComponent }
];

@NgModule({
  declarations: [
    ProdutosListComponent,
    ProdutoFormComponent
  ],
  imports: [
    SharedModule,
    RouterModule.forChild(routes)
  ]
})
export class ProdutosModule { }