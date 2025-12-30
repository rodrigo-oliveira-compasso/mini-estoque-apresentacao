import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map, startWith } from 'rxjs/operators';

import { Produto } from '../../../shared/models/produto.model';
import { ProdutosService } from '../../../shared/services/produtos.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-produtos-list',
  templateUrl: './produtos-list.component.html',
  styleUrls: ['./produtos-list.component.scss']
})
export class ProdutosListComponent implements OnInit {
  produtos$ = new BehaviorSubject<Produto[]>([]);
  loading = false;
  
  // Filtros
  searchTerm$ = new BehaviorSubject<string>('');
  showLowStock$ = new BehaviorSubject<boolean>(false);
  
  // Produtos filtrados
  filteredProdutos$: Observable<Produto[]>;
  
  displayedColumns: string[] = ['nome', 'categoria', 'estoqueAtual', 'estoqueMinimo', 'status', 'acoes'];

  constructor(
    private produtosService: ProdutosService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private router: Router
  ) {
    this.filteredProdutos$ = combineLatest([
      this.produtos$,
      this.searchTerm$.pipe(startWith('')),
      this.showLowStock$.pipe(startWith(false))
    ]).pipe(
      map(([produtos, searchTerm, showLowStock]) => {
        let filtered = produtos;
        
        // Filtro por nome
        if (searchTerm) {
          filtered = filtered.filter(p => 
            p.nome.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }
        
        // Filtro baixo estoque
        if (showLowStock) {
          filtered = filtered.filter(p => p.estoqueAtual < p.estoqueMinimo);
        }
        
        return filtered;
      })
    );
  }

  ngOnInit(): void {
    this.loadProdutos();
  }

  loadProdutos(): void {
    this.loading = true;
    this.produtosService.list().subscribe({
      next: (produtos) => {
        this.produtos$.next(produtos);
        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar produtos:', error);
        this.snackBar.open('Erro ao carregar produtos', 'Fechar', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchTerm$.next(value);
  }

  onLowStockToggle(checked: boolean): void {
    this.showLowStock$.next(checked);
  }

  isLowStock(produto: Produto): boolean {
    return produto.estoqueAtual < produto.estoqueMinimo;
  }

  editProduto(id: number): void {
    this.router.navigate(['/produtos', id, 'editar']);
  }

  movimentarProduto(id: number): void {
    this.router.navigate(['/movimentar'], { queryParams: { produtoId: id } });
  }

  toggleStatus(produto: Produto): void {
    const action = produto.ativo ? 'desativar' : 'ativar';
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: `${action.charAt(0).toUpperCase() + action.slice(1)} Produto`,
        message: `Deseja realmente ${action} o produto "${produto.nome}"?`,
        confirmText: action.charAt(0).toUpperCase() + action.slice(1)
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result && produto.id) {
        this.produtosService.toggleStatus(produto.id).subscribe({
          next: () => {
            this.snackBar.open(`Produto ${action}do com sucesso!`, 'Fechar', { duration: 3000 });
            this.loadProdutos();
          },
          error: (error) => {
            console.error(`Erro ao ${action} produto:`, error);
            this.snackBar.open(`Erro ao ${action} produto`, 'Fechar', { duration: 3000 });
          }
        });
      }
    });
  }
}