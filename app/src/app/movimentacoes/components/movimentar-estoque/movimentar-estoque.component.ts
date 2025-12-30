import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';

import { Produto } from '../../../shared/models/produto.model';
import { TipoMovimentacao } from '../../../shared/models/movimentacao.model';
import { ProdutosService } from '../../../shared/services/produtos.service';
import { MovimentacoesService } from '../../../shared/services/movimentacoes.service';

@Component({
  selector: 'app-movimentar-estoque',
  templateUrl: './movimentar-estoque.component.html',
  styleUrls: ['./movimentar-estoque.component.scss']
})
export class MovimentarEstoqueComponent implements OnInit {
  form: FormGroup;
  produtos$: Observable<Produto[]>;
  loading = false;
  selectedProduto?: Produto;

  tiposMovimentacao = [
    { value: TipoMovimentacao.ENTRADA, label: 'Entrada' },
    { value: TipoMovimentacao.SAIDA, label: 'Saída' }
  ];

  constructor(
    private fb: FormBuilder,
    private produtosService: ProdutosService,
    private movimentacoesService: MovimentacoesService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.form = this.createForm();
    this.produtos$ = this.produtosService.list();
  }

  ngOnInit(): void {
    // Verificar se há produtoId na query string
    const produtoId = this.route.snapshot.queryParamMap.get('produtoId');
    if (produtoId) {
      this.form.patchValue({ produtoId: +produtoId });
      this.onProdutoChange(+produtoId);
    }

    // Observar mudanças no produto selecionado
    this.form.get('produtoId')?.valueChanges.subscribe(produtoId => {
      if (produtoId) {
        this.onProdutoChange(produtoId);
      }
    });
  }

  private createForm(): FormGroup {
    return this.fb.group({
      produtoId: ['', Validators.required],
      tipo: ['', Validators.required],
      quantidade: ['', [Validators.required, Validators.min(1)]],
      observacao: ['']
    });
  }

  private onProdutoChange(produtoId: number): void {
    this.produtos$.subscribe(produtos => {
      this.selectedProduto = produtos.find(p => p.id === produtoId);
    });
  }

  get estoqueApos(): number {
    if (!this.selectedProduto || !this.form.get('quantidade')?.value || !this.form.get('tipo')?.value) {
      return this.selectedProduto?.estoqueAtual || 0;
    }

    const quantidade = this.form.get('quantidade')?.value;
    const tipo = this.form.get('tipo')?.value;
    const estoqueAtual = this.selectedProduto.estoqueAtual;

    return tipo === TipoMovimentacao.ENTRADA 
      ? estoqueAtual + quantidade 
      : estoqueAtual - quantidade;
  }

  get canSubmit(): boolean {
    if (!this.form.valid || !this.selectedProduto) {
      return false;
    }

    const tipo = this.form.get('tipo')?.value;
    const quantidade = this.form.get('quantidade')?.value;

    // Se for saída, verificar se não excede o estoque atual
    if (tipo === TipoMovimentacao.SAIDA) {
      return quantidade <= this.selectedProduto.estoqueAtual;
    }

    return true;
  }

  onSubmit(): void {
    if (!this.canSubmit) {
      this.markFormGroupTouched();
      return;
    }

    this.loading = true;
    const formValue = this.form.value;

    this.movimentacoesService.create(formValue).subscribe({
      next: () => {
        this.snackBar.open('Movimentação realizada com sucesso!', 'Fechar', { duration: 3000 });
        this.router.navigate(['/produtos']);
      },
      error: (error) => {
        console.error('Erro ao realizar movimentação:', error);
        
        if (error.status === 409) {
          this.snackBar.open('Estoque insuficiente para esta operação', 'Fechar', { duration: 5000 });
        } else {
          this.snackBar.open('Erro ao realizar movimentação', 'Fechar', { duration: 3000 });
        }
        
        this.loading = false;
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/produtos']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      const control = this.form.get(key);
      control?.markAsTouched();
    });
  }

  getErrorMessage(fieldName: string): string {
    const control = this.form.get(fieldName);
    if (control?.hasError('required')) {
      return `${this.getFieldLabel(fieldName)} é obrigatório`;
    }
    if (control?.hasError('min')) {
      return `${this.getFieldLabel(fieldName)} deve ser maior que 0`;
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      produtoId: 'Produto',
      tipo: 'Tipo de movimentação',
      quantidade: 'Quantidade'
    };
    return labels[fieldName] || fieldName;
  }
}