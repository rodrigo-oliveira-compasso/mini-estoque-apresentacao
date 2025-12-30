# Arquitetura do Sistema Mini Estoque

## Visão Geral da Arquitetura

O sistema Mini Estoque foi desenvolvido seguindo os princípios de arquitetura modular do Angular, utilizando NgModules para organização e lazy loading para otimização de performance.

## Diagrama de Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                        AppModule                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌──────────────┐ │
│  │  MaterialModule │  │   SharedModule  │  │ AppComponent │ │
│  └─────────────────┘  └─────────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────────┘
                                │
                    ┌───────────┴───────────┐
                    │                       │
        ┌───────────▼──────────┐  ┌────────▼──────────────┐
        │    ProdutosModule    │  │  MovimentacoesModule  │
        │                     │  │                       │
        │ ┌─────────────────┐ │  │ ┌───────────────────┐ │
        │ │ProdutosListComp │ │  │ │MovimentarEstoque  │ │
        │ └─────────────────┘ │  │ │    Component      │ │
        │ ┌─────────────────┐ │  │ └───────────────────┘ │
        │ │ProdutoFormComp  │ │  │ ┌───────────────────┐ │
        │ └─────────────────┘ │  │ │ HistoricoComponent│ │
        └─────────────────────┘  │ └───────────────────┘ │
                                 └───────────────────────┘
```

## Camadas da Aplicação

### 1. Camada de Apresentação (Presentation Layer)

**Responsabilidades:**
- Renderização da interface do usuário
- Captura de eventos do usuário
- Validação de formulários
- Feedback visual (loading, erros, sucessos)

**Componentes:**
- `AppComponent`: Shell da aplicação
- `ProdutosListComponent`: Lista de produtos
- `ProdutoFormComponent`: Formulário de produto
- `MovimentarEstoqueComponent`: Movimentação de estoque
- `HistoricoComponent`: Histórico de movimentações

### 2. Camada de Serviços (Service Layer)

**Responsabilidades:**
- Comunicação com APIs externas
- Gerenciamento de estado da aplicação
- Lógica de negócio
- Cache de dados

**Serviços:**
- `ProdutosService`: CRUD de produtos
- `MovimentacoesService`: Gestão de movimentações

### 3. Camada de Dados (Data Layer)

**Responsabilidades:**
- Definição de modelos de dados
- Interfaces para comunicação com API
- Tipagem forte com TypeScript

**Modelos:**
- `Produto`: Interface do produto
- `Movimentacao`: Interface da movimentação
- `TipoMovimentacao`: Enum para tipos

## Padrões Arquiteturais Utilizados

### 1. Module Pattern

```typescript
// Organização em módulos funcionais
@NgModule({
  declarations: [ProdutosListComponent, ProdutoFormComponent],
  imports: [SharedModule, RouterModule.forChild(routes)],
  providers: []
})
export class ProdutosModule { }
```

### 2. Dependency Injection

```typescript
// Injeção de dependências
constructor(
  private produtosService: ProdutosService,
  private snackBar: MatSnackBar,
  private dialog: MatDialog
) {}
```

### 3. Observable Pattern

```typescript
// Programação reativa com RxJS
filteredProdutos$ = combineLatest([
  this.produtos$,
  this.searchTerm$,
  this.showLowStock$
]).pipe(
  map(([produtos, searchTerm, showLowStock]) => {
    // Lógica de filtro
  })
);
```

### 4. Reactive Forms

```typescript
// Formulários reativos
this.form = this.fb.group({
  nome: ['', [Validators.required, Validators.minLength(2)]],
  categoria: ['', Validators.required],
  estoqueMinimo: [0, [Validators.required, Validators.min(0)]]
});
```

## Estrutura de Módulos

### AppModule (Root Module)
- **Função**: Bootstrap da aplicação
- **Imports**: Módulos essenciais (Browser, Animations, HttpClient)
- **Providers**: Serviços globais

### MaterialModule
- **Função**: Centralizar imports do Angular Material
- **Exports**: Todos os componentes Material utilizados
- **Benefício**: Reutilização e manutenibilidade

### SharedModule
- **Função**: Código compartilhado entre módulos
- **Exports**: Componentes, diretivas e pipes reutilizáveis
- **Inclui**: LoadingSpinner, ConfirmDialog, MaterialModule

### Feature Modules (ProdutosModule, MovimentacoesModule)
- **Função**: Funcionalidades específicas
- **Lazy Loading**: Carregamento sob demanda
- **Encapsulamento**: Lógica isolada por domínio

## Fluxo de Dados

### 1. Fluxo de Leitura (Read Flow)

```
Component → Service → HTTP Client → API → Response → Service → Component
```

**Exemplo:**
```typescript
// Component
ngOnInit() {
  this.produtosService.list().subscribe(produtos => {
    this.produtos$.next(produtos);
  });
}

// Service
list(): Observable<Produto[]> {
  return this.http.get<Produto[]>(this.baseUrl);
}
```

### 2. Fluxo de Escrita (Write Flow)

```
User Action → Component → Validation → Service → HTTP Client → API → Response → Feedback
```

**Exemplo:**
```typescript
// Component
onSubmit() {
  if (this.form.valid) {
    this.produtosService.create(this.form.value).subscribe({
      next: () => this.showSuccess(),
      error: () => this.showError()
    });
  }
}
```

## Gerenciamento de Estado

### Estado Local (Component State)
- Utilizado para dados específicos do componente
- Implementado com BehaviorSubject para reatividade
- Exemplo: filtros, loading states, form data

### Estado Compartilhado (Service State)
- Dados compartilhados entre componentes
- Cache de produtos para evitar requisições desnecessárias
- Comunicação via observables

```typescript
// Service com estado
@Injectable({ providedIn: 'root' })
export class ProdutosService {
  private produtosCache$ = new BehaviorSubject<Produto[]>([]);
  
  get produtos$() {
    return this.produtosCache$.asObservable();
  }
}
```

## Tratamento de Erros

### Estratégia de Error Handling

1. **HTTP Interceptors**: Captura global de erros
2. **Service Level**: Tratamento específico por serviço
3. **Component Level**: Feedback visual ao usuário

```typescript
// Tratamento no componente
this.service.create(data).subscribe({
  next: (result) => this.handleSuccess(result),
  error: (error) => this.handleError(error)
});

private handleError(error: any) {
  let message = 'Erro inesperado';
  
  if (error.status === 409) {
    message = 'Conflito de dados';
  } else if (error.status === 400) {
    message = 'Dados inválidos';
  }
  
  this.snackBar.open(message, 'Fechar', { duration: 3000 });
}
```

## Roteamento e Navegação

### Lazy Loading Strategy

```typescript
const routes: Routes = [
  {
    path: 'produtos',
    loadChildren: () => import('./produtos/produtos.module').then(m => m.ProdutosModule)
  },
  {
    path: 'movimentacoes',
    loadChildren: () => import('./movimentacoes/movimentacoes.module').then(m => m.MovimentacoesModule)
  }
];
```

### Benefícios:
- Redução do bundle inicial
- Carregamento sob demanda
- Melhor performance percebida

## Comunicação entre Componentes

### 1. Parent-Child Communication
```typescript
// Parent para Child
@Input() produto: Produto;

// Child para Parent
@Output() produtoSelecionado = new EventEmitter<Produto>();
```

### 2. Service-based Communication
```typescript
// Via serviço compartilhado
@Injectable()
export class CommunicationService {
  private messageSource = new Subject<string>();
  message$ = this.messageSource.asObservable();
  
  sendMessage(message: string) {
    this.messageSource.next(message);
  }
}
```

## Otimizações de Performance

### 1. OnPush Change Detection
```typescript
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OptimizedComponent {}
```

### 2. TrackBy Functions
```typescript
trackByProdutoId(index: number, produto: Produto): number {
  return produto.id!;
}
```

### 3. Async Pipe
```typescript
// Template
<div *ngFor="let produto of produtos$ | async">
```

## Validações e Formulários

### Estratégia de Validação

1. **Client-side**: Validações imediatas no formulário
2. **Server-side**: Validações de negócio na API
3. **Cross-field**: Validações entre campos relacionados

```typescript
// Validador customizado
static estoqueValido(control: AbstractControl): ValidationErrors | null {
  const estoque = control.get('estoqueAtual')?.value;
  const minimo = control.get('estoqueMinimo')?.value;
  
  if (estoque < minimo) {
    return { estoqueInsuficiente: true };
  }
  
  return null;
}
```

## Testes (Estratégia Futura)

### Pirâmide de Testes

1. **Unit Tests**: Testes de componentes e serviços isolados
2. **Integration Tests**: Testes de interação entre componentes
3. **E2E Tests**: Testes de fluxos completos do usuário

### Ferramentas Sugeridas
- **Jasmine/Karma**: Testes unitários
- **Cypress**: Testes E2E
- **Angular Testing Utilities**: Helpers específicos do Angular

## Deployment e Build

### Build Strategy

```typescript
// Configurações de build
"configurations": {
  "production": {
    "optimization": true,
    "outputHashing": "all",
    "sourceMap": false,
    "namedChunks": false,
    "aot": true,
    "extractLicenses": true,
    "vendorChunk": false,
    "buildOptimizer": true
  }
}
```

### Otimizações de Bundle
- Tree shaking automático
- Code splitting por rota
- Lazy loading de módulos
- Minificação e compressão

## Monitoramento e Logging

### Estratégia de Logging (Futura)

```typescript
// Service de logging
@Injectable()
export class LoggingService {
  logError(error: any, context?: string) {
    console.error(`[${context}]`, error);
    // Enviar para serviço de monitoramento
  }
  
  logInfo(message: string, data?: any) {
    console.log(message, data);
  }
}
```

## Considerações de Segurança

### Práticas Implementadas

1. **Sanitização**: Angular sanitiza automaticamente
2. **HTTPS**: Configuração para produção
3. **Validação**: Dupla validação (client + server)
4. **Headers**: Configuração de headers de segurança

### Melhorias Futuras

1. **Authentication**: JWT tokens
2. **Authorization**: Guards de rota
3. **CSRF Protection**: Tokens anti-CSRF
4. **Content Security Policy**: Headers CSP

## Escalabilidade

### Preparação para Crescimento

1. **Modular Architecture**: Fácil adição de novos módulos
2. **Lazy Loading**: Performance mantida com crescimento
3. **Service Abstraction**: Fácil troca de implementações
4. **Component Reusability**: Redução de duplicação

### Pontos de Extensão

1. **Novos Módulos**: Seguir padrão estabelecido
2. **Novos Serviços**: Implementar interfaces consistentes
3. **Novos Componentes**: Utilizar SharedModule
4. **Novas Rotas**: Manter lazy loading strategy