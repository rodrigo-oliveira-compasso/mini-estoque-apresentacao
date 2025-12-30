# Guia de Componentes - Mini Estoque

## Visão Geral

Este documento detalha todos os componentes do sistema Mini Estoque, suas responsabilidades, inputs, outputs e como utilizá-los.

## Estrutura de Componentes

```
src/app/
├── shared/
│   └── components/
│       ├── loading-spinner/
│       └── confirm-dialog/
├── produtos/
│   └── components/
│       ├── produtos-list/
│       └── produto-form/
└── movimentacoes/
    └── components/
        ├── movimentar-estoque/
        └── historico/
```

## Componentes Compartilhados (Shared)

### LoadingSpinnerComponent

**Localização**: `src/app/shared/components/loading-spinner/`

**Propósito**: Exibir indicador de carregamento durante operações assíncronas.

#### Uso

```html
<app-loading-spinner *ngIf="loading"></app-loading-spinner>
```

#### Implementação

```typescript
@Component({
  selector: 'app-loading-spinner',
  template: `
    <div class="spinner-container">
      <mat-spinner diameter="50"></mat-spinner>
      <p>Carregando...</p>
    </div>
  `,
  styles: [`
    .spinner-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    
    p {
      margin-top: 16px;
      color: #666;
    }
  `]
})
export class LoadingSpinnerComponent { }
```

#### Características

- **Sem inputs/outputs**: Componente puramente visual
- **Responsivo**: Adapta-se ao container pai
- **Acessível**: Inclui texto para screen readers
- **Reutilizável**: Usado em toda a aplicação

---

### ConfirmDialogComponent

**Localização**: `src/app/shared/components/confirm-dialog/`

**Propósito**: Modal de confirmação para ações críticas.

#### Interface de Dados

```typescript
export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}
```

#### Uso

```typescript
// No componente
const dialogRef = this.dialog.open(ConfirmDialogComponent, {
  data: {
    title: 'Confirmar Exclusão',
    message: 'Deseja realmente excluir este produto?',
    confirmText: 'Excluir',
    cancelText: 'Cancelar'
  }
});

dialogRef.afterClosed().subscribe(result => {
  if (result) {
    // Usuário confirmou
    this.deleteProduct();
  }
});
```

#### Implementação

```typescript
@Component({
  selector: 'app-confirm-dialog',
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      <p>{{ data.message }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">
        {{ data.cancelText || 'Cancelar' }}
      </button>
      <button mat-raised-button color="primary" (click)="onConfirm()">
        {{ data.confirmText || 'Confirmar' }}
      </button>
    </mat-dialog-actions>
  `
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
```

#### Características

- **Configurável**: Textos personalizáveis
- **Retorno booleano**: `true` para confirmação, `false` para cancelamento
- **Acessível**: Navegação por teclado e foco adequado
- **Responsivo**: Adapta-se a diferentes tamanhos de tela

---

## Componentes de Produtos

### ProdutosListComponent

**Localização**: `src/app/produtos/components/produtos-list/`

**Propósito**: Listar produtos com filtros e ações.

#### Funcionalidades

- ✅ Lista produtos em tabela
- ✅ Filtro por nome (busca em tempo real)
- ✅ Toggle para mostrar apenas produtos com baixo estoque
- ✅ Ações: editar, movimentar, ativar/desativar
- ✅ Indicadores visuais para status e baixo estoque
- ✅ Responsivo para mobile

#### Propriedades Principais

```typescript
export class ProdutosListComponent implements OnInit {
  produtos$ = new BehaviorSubject<Produto[]>([]);
  loading = false;
  
  // Filtros
  searchTerm$ = new BehaviorSubject<string>('');
  showLowStock$ = new BehaviorSubject<boolean>(false);
  
  // Produtos filtrados
  filteredProdutos$: Observable<Produto[]>;
  
  displayedColumns: string[] = ['nome', 'categoria', 'estoqueAtual', 'estoqueMinimo', 'status', 'acoes'];
}
```

#### Métodos Principais

```typescript
// Carregamento de dados
loadProdutos(): void {
  this.loading = true;
  this.produtosService.list().subscribe({
    next: (produtos) => {
      this.produtos$.next(produtos);
      this.loading = false;
    },
    error: (error) => {
      this.handleError(error);
      this.loading = false;
    }
  });
}

// Filtros
onSearchChange(value: string): void {
  this.searchTerm$.next(value);
}

onLowStockToggle(checked: boolean): void {
  this.showLowStock$.next(checked);
}

// Ações
editProduto(id: number): void {
  this.router.navigate(['/produtos', id, 'editar']);
}

movimentarProduto(id: number): void {
  this.router.navigate(['/movimentar'], { queryParams: { produtoId: id } });
}

toggleStatus(produto: Produto): void {
  // Abre dialog de confirmação e executa ação
}
```

#### Template Highlights

```html
<!-- Filtros -->
<div class="filters">
  <mat-form-field appearance="outline" class="search-field">
    <mat-label>Buscar por nome</mat-label>
    <input matInput (input)="onSearchChange($event.target?.value || '')">
    <mat-icon matSuffix>search</mat-icon>
  </mat-form-field>

  <mat-slide-toggle (change)="onLowStockToggle($event.checked)">
    Apenas baixo estoque
  </mat-slide-toggle>

  <button mat-raised-button color="primary" routerLink="/produtos/novo">
    <mat-icon>add</mat-icon>
    Novo Produto
  </button>
</div>

<!-- Tabela -->
<table mat-table [dataSource]="filteredProdutos$ | async">
  <!-- Colunas definidas aqui -->
</table>
```

#### Estilos Responsivos

```scss
.filters {
  display: flex;
  gap: 16px;
  align-items: center;
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .filters {
    flex-direction: column;
    align-items: stretch;
  }
}
```

---

### ProdutoFormComponent

**Localização**: `src/app/produtos/components/produto-form/`

**Propósito**: Formulário para criar e editar produtos.

#### Funcionalidades

- ✅ Formulário reativo com validações
- ✅ Reutilização para criar/editar
- ✅ Validações em tempo real
- ✅ Feedback visual de erros
- ✅ Loading states durante submissão

#### Propriedades Principais

```typescript
export class ProdutoFormComponent implements OnInit {
  form: FormGroup;
  loading = false;
  isEditing = false;
  produtoId?: number;

  categorias = [
    'Eletrônicos', 'Roupas', 'Casa e Jardim', 'Esportes',
    'Livros', 'Alimentação', 'Beleza', 'Automóveis', 'Outros'
  ];
}
```

#### Configuração do Formulário

```typescript
private createForm(): FormGroup {
  return this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2)]],
    categoria: ['', Validators.required],
    estoqueMinimo: [0, [Validators.required, Validators.min(0)]],
    ativo: [true]
  });
}
```

#### Validações Customizadas

```typescript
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
```

#### Submissão do Formulário

```typescript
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
      this.handleError(error);
      this.loading = false;
    }
  });
}
```

---

## Componentes de Movimentações

### MovimentarEstoqueComponent

**Localização**: `src/app/movimentacoes/components/movimentar-estoque/`

**Propósito**: Registrar movimentações de entrada e saída de estoque.

#### Funcionalidades

- ✅ Seleção de produto com informações detalhadas
- ✅ Escolha do tipo de movimentação (ENTRADA/SAÍDA)
- ✅ Preview do estoque após movimentação
- ✅ Validação de estoque insuficiente
- ✅ Campo opcional para observações

#### Propriedades Principais

```typescript
export class MovimentarEstoqueComponent implements OnInit {
  form: FormGroup;
  produtos$: Observable<Produto[]>;
  loading = false;
  selectedProduto?: Produto;

  tiposMovimentacao = [
    { value: TipoMovimentacao.ENTRADA, label: 'Entrada' },
    { value: TipoMovimentacao.SAIDA, label: 'Saída' }
  ];
}
```

#### Cálculo do Estoque Após Movimentação

```typescript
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
```

#### Validação de Submissão

```typescript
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
```

#### Template com Preview

```html
<!-- Informações do produto selecionado -->
<div class="produto-info" *ngIf="selectedProduto">
  <mat-card class="info-card">
    <mat-card-content>
      <div class="info-grid">
        <div class="info-item">
          <span class="label">Estoque Atual:</span>
          <span class="value">{{ selectedProduto.estoqueAtual }}</span>
        </div>
        <!-- Outras informações -->
      </div>
    </mat-card-content>
  </mat-card>
</div>

<!-- Preview do estoque após movimentação -->
<div class="estoque-preview" *ngIf="selectedProduto && form.get('quantidade')?.value && form.get('tipo')?.value">
  <mat-card class="preview-card">
    <mat-card-content>
      <div class="preview-content">
        <span class="preview-label">Estoque após movimentação:</span>
        <span class="preview-value" [class.negative]="estoqueApos < 0">
          {{ estoqueApos }}
        </span>
      </div>
      <div class="warning" *ngIf="form.get('tipo')?.value === 'SAIDA' && form.get('quantidade')?.value > selectedProduto.estoqueAtual">
        <mat-icon color="warn">warning</mat-icon>
        <span>Quantidade de saída maior que estoque atual!</span>
      </div>
    </mat-card-content>
  </mat-card>
</div>
```

---

### HistoricoComponent

**Localização**: `src/app/movimentacoes/components/historico/`

**Propósito**: Exibir histórico completo de movimentações com filtros.

#### Funcionalidades

- ✅ Lista todas as movimentações
- ✅ Filtros por produto e tipo
- ✅ Ordenação por data (mais recentes primeiro)
- ✅ Mapeamento de produto ID para nome
- ✅ Indicadores visuais para tipos de movimentação

#### Propriedades Principais

```typescript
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
}
```

#### Filtros Reativos

```typescript
// Configuração dos filtros reativos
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
```

#### Mapeamento de Produtos

```typescript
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
      this.handleError(error);
      this.loading = false;
    }
  });
}
```

#### Formatação de Dados

```typescript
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
```

---

## Padrões de Desenvolvimento

### Estrutura de Componente

Todos os componentes seguem a mesma estrutura:

```
component-name/
├── component-name.component.ts      # Lógica do componente
├── component-name.component.html    # Template
├── component-name.component.scss    # Estilos
└── component-name.component.spec.ts # Testes (futuro)
```

### Convenções de Nomenclatura

- **Componentes**: PascalCase (ex: `ProdutoFormComponent`)
- **Seletores**: kebab-case com prefixo `app-` (ex: `app-produto-form`)
- **Arquivos**: kebab-case (ex: `produto-form.component.ts`)
- **Propriedades**: camelCase (ex: `isEditing`)
- **Métodos**: camelCase (ex: `loadProdutos`)

### Padrões de Template

#### Estrutura Básica

```html
<mat-card>
  <mat-card-header>
    <mat-card-title>Título</mat-card-title>
    <mat-card-subtitle>Subtítulo</mat-card-subtitle>
  </mat-card-header>

  <mat-card-content>
    <!-- Loading -->
    <app-loading-spinner *ngIf="loading"></app-loading-spinner>
    
    <!-- Conteúdo principal -->
    <div *ngIf="!loading">
      <!-- Conteúdo aqui -->
    </div>
  </mat-card-content>
</mat-card>
```

#### Formulários

```html
<form [formGroup]="form" (ngSubmit)="onSubmit()">
  <div class="form-row">
    <mat-form-field appearance="outline" class="full-width">
      <mat-label>Label</mat-label>
      <input matInput formControlName="campo">
      <mat-error *ngIf="form.get('campo')?.invalid && form.get('campo')?.touched">
        {{ getErrorMessage('campo') }}
      </mat-error>
    </mat-form-field>
  </div>

  <div class="form-actions">
    <button type="button" mat-button (click)="onCancel()">
      Cancelar
    </button>
    <button type="submit" mat-raised-button color="primary" [disabled]="form.invalid || loading">
      Salvar
    </button>
  </div>
</form>
```

#### Tabelas

```html
<table mat-table [dataSource]="dataSource">
  <ng-container matColumnDef="coluna">
    <th mat-header-cell *matHeaderCellDef>Header</th>
    <td mat-cell *matCellDef="let item">{{ item.propriedade }}</td>
  </ng-container>

  <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
  <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
</table>
```

### Padrões de Estilo

#### Variáveis CSS

```scss
// Cores
$primary-color: #3f51b5;
$accent-color: #ff4081;
$warn-color: #f44336;

// Espaçamentos
$spacing-xs: 4px;
$spacing-sm: 8px;
$spacing-md: 16px;
$spacing-lg: 24px;
$spacing-xl: 32px;

// Breakpoints
$mobile: 768px;
$tablet: 1024px;
$desktop: 1200px;
```

#### Classes Utilitárias

```scss
.full-width {
  width: 100%;
}

.text-center {
  text-align: center;
}

.flex-spacer {
  flex: 1 1 auto;
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}
```

### Tratamento de Erros

#### Padrão de Error Handling

```typescript
private handleError(error: any): void {
  console.error('Erro no componente:', error);
  
  let message = 'Erro inesperado';
  
  if (error.status === 400) {
    message = 'Dados inválidos';
  } else if (error.status === 404) {
    message = 'Recurso não encontrado';
  } else if (error.status === 409) {
    message = 'Conflito de dados';
  }
  
  this.snackBar.open(message, 'Fechar', { duration: 3000 });
}
```

### Acessibilidade

#### Práticas Implementadas

- **Labels**: Todos os campos têm labels apropriados
- **ARIA**: Atributos ARIA quando necessário
- **Foco**: Gerenciamento adequado do foco
- **Contraste**: Cores com contraste adequado
- **Navegação**: Suporte completo à navegação por teclado

#### Exemplo de Implementação

```html
<mat-form-field>
  <mat-label>Nome do Produto</mat-label>
  <input matInput 
         formControlName="nome"
         aria-describedby="nome-error"
         [attr.aria-invalid]="form.get('nome')?.invalid">
  <mat-error id="nome-error">
    {{ getErrorMessage('nome') }}
  </mat-error>
</mat-form-field>
```

### Performance

#### Otimizações Implementadas

- **OnPush**: Change detection otimizada onde apropriado
- **TrackBy**: Funções trackBy em listas
- **Async Pipe**: Uso do async pipe para observables
- **Lazy Loading**: Carregamento sob demanda de módulos

#### Exemplo de TrackBy

```typescript
trackByProdutoId(index: number, produto: Produto): number {
  return produto.id!;
}
```

```html
<tr mat-row 
    *matRowDef="let produto; columns: displayedColumns; trackBy: trackByProdutoId">
</tr>
```