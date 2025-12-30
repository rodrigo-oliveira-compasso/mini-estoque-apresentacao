import { Component, OnInit } from '@angular/core';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map, startWith } from 'rxjs/operators';

import { Movimentacao, TipoMovimentacao } from '../../../shared/models/movimentacao.model';
import { Produto } from '../../../shared/models/produto.model';
import { MovimentacoesService } from '../../../shared/services/movimentacoes.service';
import { ProdutosService } from '../../../shared/services/produtos.service';

@Component({
  selector: 'app-historico',
  templateUrl: './historico.component.html',
  styleUrls: ['./historico.component.scss']
})
export class HistoricoComponent implements OnInit {
  movimentacoes$ = new BehaviorSubject<Movimentacao[]>([]);
  produtos$ = new BehaviorSubject<Produto[]>([]);
  loading = false;
  
  // Filtros
  selectedProdutoId$ = new BehaviorSubject<number | null>(null);
  selectedTipo$ = new BehaviorSubject<TipoMovimentacao | null>(null);
  
  // Movimentações filtradas
  filteredMovimentacoes$: Observable<Movimentacao[]>;
  
  displayedColumns: string[] = ['data', 'produto', 'tipo', 'quantidade', 'observacao'];
  
  tiposMovimentacao = [
    { value: TipoMovimentacao.ENTRADA, label: 'Entrada' },
    { value: TipoMovimentacao.SAIDA, label: 'Saída' }
  ];

  constructor(
    private movimentacoesService: MovimentacoesService,
    private produtosService: ProdutosService
  ) {
    this.filteredMovimentacoes$ = combineLatest([
      this.movimentacoes$,
      this.selectedProdutoId$.pipe(startWith(null)),
      this.selectedTipo$.pipe(startWith(null))
    ]).pipe(
      map(([movimentacoes, produtoId, tipo]) => {
        let filtered = movimentacoes;
        
        // Filtro por produto
        if (produtoId) {
          filtered = filtered.filter(m => m.produtoId === produtoId);
        }
        
        // Filtro por tipo
        if (tipo) {
          filtered = filtered.filter(m => m.tipo === tipo);
        }
        
        return filtered.sort((a, b) => 
          new Date(b.data).getTime() - new Date(a.data).getTime()
        );
      })
    );
  }

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    this.loading = true;
    
    // Carregar produtos primeiro
    this.produtosService.list().subscribe({
      next: (produtos) => {
        this.produtos$.next(produtos);
        this.loadMovimentacoes();
      },
      error: (error) => {
        console.error('Erro ao carregar produtos:', error);
        this.loading = false;
      }
    });
  }

  private loadMovimentacoes(): void {
    this.movimentacoesService.list().subscribe({
      next: (movimentacoes) => {
        // Mapear nomes dos produtos
        const produtos = this.produtos$.value;
        const movimentacoesComNomes = movimentacoes.map(mov => ({
          ...mov,
          produtoNome: produtos.find(p => p.id === mov.produtoId)?.nome || 'Produto não encontrado'
        }));
        
        this.movimentacoes$.next(movimentacoesComNomes);
        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar movimentações:', error);
        this.loading = false;
      }
    });
  }

  onProdutoFilterChange(produtoId: number | null): void {
    this.selectedProdutoId$.next(produtoId);
  }

  onTipoFilterChange(tipo: TipoMovimentacao | null): void {
    this.selectedTipo$.next(tipo);
  }

  clearFilters(): void {
    this.selectedProdutoId$.next(null);
    this.selectedTipo$.next(null);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getTipoLabel(tipo: TipoMovimentacao): string {
    return this.tiposMovimentacao.find(t => t.value === tipo)?.label || tipo;
  }

  getTipoClass(tipo: TipoMovimentacao): string {
    return tipo === TipoMovimentacao.ENTRADA ? 'tipo-entrada' : 'tipo-saida';
  }
}