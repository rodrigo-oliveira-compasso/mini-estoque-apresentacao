import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ProdutosService } from '../../../shared/services/produtos.service';
import { Produto } from '../../../shared/models/produto.model';

@Component({
  selector: 'app-produto-form',
  templateUrl: './produto-form.component.html',
  styleUrls: ['./produto-form.component.scss']
})
export class ProdutoFormComponent implements OnInit {
  form: FormGroup;
  loading = false;
  isEditing = false;
  produtoId?: number;

  categorias = [
    'Eletrônicos',
    'Roupas',
    'Casa e Jardim',
    'Esportes',
    'Livros',
    'Alimentação',
    'Beleza',
    'Automóveis',
    'Outros'
  ];

  constructor(
    private fb: FormBuilder,
    private produtosService: ProdutosService,
    private route: ActivatedRoute,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.form = this.createForm();
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditing = true;
      this.produtoId = +id;
      this.loadProduto();
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(2)]],
      categoria: ['', Validators.required],
      estoqueMinimo: [0, [Validators.required, Validators.min(0)]],
      ativo: [true]
    });
  }

  private loadProduto(): void {
    if (!this.produtoId) return;

    this.loading = true;
    this.produtosService.getById(this.produtoId).subscribe({
      next: (produto) => {
        this.form.patchValue({
          nome: produto.nome,
          categoria: produto.categoria,
          estoqueMinimo: produto.estoqueMinimo,
          ativo: produto.ativo
        });
        this.loading = false;
      },
      error: (error) => {
        console.error('Erro ao carregar produto:', error);
        this.snackBar.open('Erro ao carregar produto', 'Fechar', { duration: 3000 });
        this.router.navigate(['/produtos']);
        this.loading = false;
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.loading = true;
    const formValue = this.form.value;

    const request$ = this.isEditing
      ? this.produtosService.update(this.produtoId!, { ...formValue, id: this.produtoId })
      : this.produtosService.create(formValue);

    request$.subscribe({
      next: () => {
        const action = this.isEditing ? 'atualizado' : 'criado';
        this.snackBar.open(`Produto ${action} com sucesso!`, 'Fechar', { duration: 3000 });
        this.router.navigate(['/produtos']);
      },
      error: (error) => {
        console.error('Erro ao salvar produto:', error);
        const action = this.isEditing ? 'atualizar' : 'criar';
        this.snackBar.open(`Erro ao ${action} produto`, 'Fechar', { duration: 3000 });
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
    if (control?.hasError('minlength')) {
      return `${this.getFieldLabel(fieldName)} deve ter pelo menos 2 caracteres`;
    }
    if (control?.hasError('min')) {
      return `${this.getFieldLabel(fieldName)} deve ser maior ou igual a 0`;
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      nome: 'Nome',
      categoria: 'Categoria',
      estoqueMinimo: 'Estoque mínimo'
    };
    return labels[fieldName] || fieldName;
  }
}