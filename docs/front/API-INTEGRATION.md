# Integração com API - Mini Estoque

## Visão Geral

Este documento descreve como o frontend Angular integra com a API REST do sistema Mini Estoque, incluindo endpoints, formatos de dados, tratamento de erros e configurações.

## Configuração Base

### Environment Configuration

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api'
};

// src/environments/environment.prod.ts
export const environment = {
  production: true,
  apiBaseUrl: 'https://api.miniestoque.com/api'
};
```

### HTTP Client Setup

```typescript
// app.module.ts
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  imports: [
    HttpClientModule,
    // outros imports
  ]
})
export class AppModule { }
```

## Endpoints da API

### Produtos

#### GET /produtos
**Descrição**: Lista todos os produtos

**Request**:
```http
GET /api/produtos
Accept: application/json
```

**Response**:
```json
[
  {
    "id": 1,
    "nome": "Notebook Dell",
    "categoria": "Eletrônicos",
    "estoqueAtual": 15,
    "estoqueMinimo": 5,
    "ativo": true,
    "createdAt": "2024-01-15T10:30:00Z",
    "updatedAt": "2024-01-20T14:45:00Z"
  }
]
```

#### GET /produtos/:id
**Descrição**: Busca produto por ID

**Request**:
```http
GET /api/produtos/1
Accept: application/json
```

**Response**:
```json
{
  "id": 1,
  "nome": "Notebook Dell",
  "categoria": "Eletrônicos",
  "estoqueAtual": 15,
  "estoqueMinimo": 5,
  "ativo": true,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-20T14:45:00Z"
}
```

#### POST /produtos
**Descrição**: Cria novo produto

**Request**:
```http
POST /api/produtos
Content-Type: application/json

{
  "nome": "Mouse Logitech",
  "categoria": "Eletrônicos",
  "estoqueMinimo": 10,
  "ativo": true
}
```

**Response**:
```json
{
  "id": 2,
  "nome": "Mouse Logitech",
  "categoria": "Eletrônicos",
  "estoqueAtual": 0,
  "estoqueMinimo": 10,
  "ativo": true,
  "createdAt": "2024-01-21T09:15:00Z",
  "updatedAt": "2024-01-21T09:15:00Z"
}
```

#### PUT /produtos/:id
**Descrição**: Atualiza produto existente

**Request**:
```http
PUT /api/produtos/1
Content-Type: application/json

{
  "id": 1,
  "nome": "Notebook Dell Inspiron",
  "categoria": "Eletrônicos",
  "estoqueMinimo": 8,
  "ativo": true
}
```

**Response**:
```json
{
  "id": 1,
  "nome": "Notebook Dell Inspiron",
  "categoria": "Eletrônicos",
  "estoqueAtual": 15,
  "estoqueMinimo": 8,
  "ativo": true,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-21T11:20:00Z"
}
```

#### DELETE /produtos/:id
**Descrição**: Remove produto (soft delete)

**Request**:
```http
DELETE /api/produtos/1
```

**Response**:
```http
204 No Content
```

#### PATCH /produtos/:id/toggle-status
**Descrição**: Alterna status ativo/inativo do produto

**Request**:
```http
PATCH /api/produtos/1/toggle-status
Content-Type: application/json
```

**Response**:
```json
{
  "id": 1,
  "nome": "Notebook Dell",
  "categoria": "Eletrônicos",
  "estoqueAtual": 15,
  "estoqueMinimo": 5,
  "ativo": false,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-21T12:00:00Z"
}
```

### Movimentações

#### GET /movimentacoes
**Descrição**: Lista movimentações com filtros opcionais

**Request**:
```http
GET /api/movimentacoes?produtoId=1&tipo=ENTRADA
Accept: application/json
```

**Query Parameters**:
- `produtoId` (opcional): ID do produto
- `tipo` (opcional): ENTRADA ou SAIDA

**Response**:
```json
[
  {
    "id": 1,
    "produtoId": 1,
    "tipo": "ENTRADA",
    "quantidade": 20,
    "observacao": "Compra inicial",
    "data": "2024-01-15T10:30:00Z",
    "createdAt": "2024-01-15T10:30:00Z"
  }
]
```

#### POST /movimentacoes
**Descrição**: Cria nova movimentação

**Request**:
```http
POST /api/movimentacoes
Content-Type: application/json

{
  "produtoId": 1,
  "tipo": "SAIDA",
  "quantidade": 5,
  "observacao": "Venda para cliente X"
}
```

**Response**:
```json
{
  "id": 2,
  "produtoId": 1,
  "tipo": "SAIDA",
  "quantidade": 5,
  "observacao": "Venda para cliente X",
  "data": "2024-01-21T14:30:00Z",
  "createdAt": "2024-01-21T14:30:00Z"
}
```

## Implementação dos Serviços

### ProdutosService

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Produto, ProdutoCreateRequest, ProdutoUpdateRequest } from '../models/produto.model';

@Injectable({
  providedIn: 'root'
})
export class ProdutosService {
  private readonly baseUrl = `${environment.apiBaseUrl}/produtos`;

  constructor(private http: HttpClient) {}

  list(): Observable<Produto[]> {
    return this.http.get<Produto[]>(this.baseUrl);
  }

  getById(id: number): Observable<Produto> {
    return this.http.get<Produto>(`${this.baseUrl}/${id}`);
  }

  create(produto: ProdutoCreateRequest): Observable<Produto> {
    return this.http.post<Produto>(this.baseUrl, produto);
  }

  update(id: number, produto: ProdutoUpdateRequest): Observable<Produto> {
    return this.http.put<Produto>(`${this.baseUrl}/${id}`, produto);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  toggleStatus(id: number): Observable<Produto> {
    return this.http.patch<Produto>(`${this.baseUrl}/${id}/toggle-status`, {});
  }
}
```

### MovimentacoesService

```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Movimentacao, MovimentacaoCreateRequest, TipoMovimentacao } from '../models/movimentacao.model';

@Injectable({
  providedIn: 'root'
})
export class MovimentacoesService {
  private readonly baseUrl = `${environment.apiBaseUrl}/movimentacoes`;

  constructor(private http: HttpClient) {}

  list(produtoId?: number, tipo?: TipoMovimentacao): Observable<Movimentacao[]> {
    let params = new HttpParams();
    
    if (produtoId) {
      params = params.set('produtoId', produtoId.toString());
    }
    
    if (tipo) {
      params = params.set('tipo', tipo);
    }

    return this.http.get<Movimentacao[]>(this.baseUrl, { params });
  }

  create(movimentacao: MovimentacaoCreateRequest): Observable<Movimentacao> {
    return this.http.post<Movimentacao>(this.baseUrl, movimentacao);
  }
}
```

## Tratamento de Erros

### Códigos de Status HTTP

| Código | Descrição | Tratamento |
|--------|-----------|------------|
| 200 | OK | Sucesso |
| 201 | Created | Recurso criado com sucesso |
| 204 | No Content | Operação realizada sem retorno |
| 400 | Bad Request | Dados inválidos - mostrar erro de validação |
| 404 | Not Found | Recurso não encontrado |
| 409 | Conflict | Conflito de dados (ex: estoque insuficiente) |
| 500 | Internal Server Error | Erro interno do servidor |

### Implementação do Tratamento

```typescript
// No componente
this.produtosService.create(produto).subscribe({
  next: (result) => {
    this.snackBar.open('Produto criado com sucesso!', 'Fechar', { duration: 3000 });
    this.router.navigate(['/produtos']);
  },
  error: (error) => {
    console.error('Erro ao criar produto:', error);
    
    let message = 'Erro ao criar produto';
    
    if (error.status === 400) {
      message = 'Dados inválidos. Verifique os campos.';
    } else if (error.status === 409) {
      message = 'Produto já existe com este nome.';
    }
    
    this.snackBar.open(message, 'Fechar', { duration: 5000 });
  }
});
```

### Tratamento Específico para Movimentações

```typescript
// Tratamento de erro 409 em movimentações
this.movimentacoesService.create(movimentacao).subscribe({
  next: () => {
    this.snackBar.open('Movimentação realizada com sucesso!', 'Fechar', { duration: 3000 });
  },
  error: (error) => {
    if (error.status === 409) {
      this.snackBar.open('Estoque insuficiente para esta operação', 'Fechar', { duration: 5000 });
    } else {
      this.snackBar.open('Erro ao realizar movimentação', 'Fechar', { duration: 3000 });
    }
  }
});
```

## Interceptors (Futuro)

### HTTP Interceptor para Tratamento Global

```typescript
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(private snackBar: MatSnackBar) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(req).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // Redirect to login
        } else if (error.status >= 500) {
          this.snackBar.open('Erro interno do servidor', 'Fechar', { duration: 5000 });
        }
        
        return throwError(() => error);
      })
    );
  }
}
```

### Loading Interceptor

```typescript
@Injectable()
export class LoadingInterceptor implements HttpInterceptor {
  constructor(private loadingService: LoadingService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    this.loadingService.setLoading(true);
    
    return next.handle(req).pipe(
      finalize(() => this.loadingService.setLoading(false))
    );
  }
}
```

## Validações de Dados

### Validação Client-Side

```typescript
// Formulário de produto
this.form = this.fb.group({
  nome: ['', [Validators.required, Validators.minLength(2)]],
  categoria: ['', Validators.required],
  estoqueMinimo: [0, [Validators.required, Validators.min(0)]],
  ativo: [true]
});
```

### Validação de Movimentação

```typescript
// Validação customizada para movimentação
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

## Cache e Performance

### Cache de Produtos

```typescript
@Injectable()
export class ProdutosService {
  private produtosCache$ = new BehaviorSubject<Produto[]>([]);
  private cacheTime = 5 * 60 * 1000; // 5 minutos
  private lastFetch = 0;

  list(): Observable<Produto[]> {
    const now = Date.now();
    
    if (now - this.lastFetch > this.cacheTime) {
      return this.http.get<Produto[]>(this.baseUrl).pipe(
        tap(produtos => {
          this.produtosCache$.next(produtos);
          this.lastFetch = now;
        })
      );
    }
    
    return this.produtosCache$.asObservable();
  }
}
```

## Paginação (Futuro)

### Interface para Paginação

```typescript
interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface PaginationParams {
  page: number;
  limit: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
```

### Implementação

```typescript
listPaginated(params: PaginationParams): Observable<PaginatedResponse<Produto>> {
  let httpParams = new HttpParams()
    .set('page', params.page.toString())
    .set('limit', params.limit.toString());
    
  if (params.search) {
    httpParams = httpParams.set('search', params.search);
  }
  
  return this.http.get<PaginatedResponse<Produto>>(this.baseUrl, { params: httpParams });
}
```

## Autenticação (Futuro)

### JWT Token Handling

```typescript
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('token');
    
    if (token) {
      const authReq = req.clone({
        headers: req.headers.set('Authorization', `Bearer ${token}`)
      });
      return next.handle(authReq);
    }
    
    return next.handle(req);
  }
}
```

## WebSocket (Futuro)

### Real-time Updates

```typescript
@Injectable()
export class WebSocketService {
  private socket$ = new WebSocketSubject('ws://localhost:3000/ws');
  
  connect(): Observable<any> {
    return this.socket$.asObservable();
  }
  
  sendMessage(message: any): void {
    this.socket$.next(message);
  }
}
```

## Testes de Integração

### Mock Service para Testes

```typescript
@Injectable()
export class MockProdutosService {
  private produtos: Produto[] = [
    { id: 1, nome: 'Produto Teste', categoria: 'Teste', estoqueAtual: 10, estoqueMinimo: 5, ativo: true }
  ];

  list(): Observable<Produto[]> {
    return of(this.produtos);
  }

  create(produto: ProdutoCreateRequest): Observable<Produto> {
    const newProduto = { ...produto, id: Date.now(), estoqueAtual: 0 };
    this.produtos.push(newProduto);
    return of(newProduto);
  }
}
```

### HTTP Testing

```typescript
describe('ProdutosService', () => {
  let service: ProdutosService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProdutosService]
    });
    
    service = TestBed.inject(ProdutosService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('should fetch produtos', () => {
    const mockProdutos = [{ id: 1, nome: 'Teste' }];

    service.list().subscribe(produtos => {
      expect(produtos).toEqual(mockProdutos);
    });

    const req = httpMock.expectOne('/api/produtos');
    expect(req.request.method).toBe('GET');
    req.flush(mockProdutos);
  });
});
```

## Monitoramento e Logs

### Logging de Requisições

```typescript
@Injectable()
export class LoggingInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    console.log(`${req.method} ${req.url}`);
    
    return next.handle(req).pipe(
      tap(event => {
        if (event instanceof HttpResponse) {
          console.log(`Response: ${event.status}`);
        }
      })
    );
  }
}
```

## Configurações de Produção

### Environment Production

```typescript
export const environment = {
  production: true,
  apiBaseUrl: 'https://api.miniestoque.com/api',
  enableLogging: false,
  cacheTimeout: 10 * 60 * 1000, // 10 minutos
  retryAttempts: 3
};
```

### Retry Logic

```typescript
list(): Observable<Produto[]> {
  return this.http.get<Produto[]>(this.baseUrl).pipe(
    retry(environment.retryAttempts),
    catchError(this.handleError)
  );
}

private handleError(error: HttpErrorResponse): Observable<never> {
  console.error('API Error:', error);
  return throwError(() => error);
}
```