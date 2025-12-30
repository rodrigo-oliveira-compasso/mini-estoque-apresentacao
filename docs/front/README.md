# Mini Estoque - Frontend Angular

Sistema de controle de estoque desenvolvido em Angular com Material Design, utilizando arquitetura modular com NgModules.

## 📋 Índice

- [Visão Geral](#visão-geral)
- [Tecnologias Utilizadas](#tecnologias-utilizadas)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Funcionalidades](#funcionalidades)
- [Instalação e Execução](#instalação-e-execução)
- [Arquitetura](#arquitetura)
- [Componentes](#componentes)
- [Serviços](#serviços)
- [Modelos de Dados](#modelos-de-dados)
- [Rotas](#rotas)
- [Configuração da API](#configuração-da-api)

## 🎯 Visão Geral

O Mini Estoque é um sistema web para gerenciamento de produtos e controle de estoque, oferecendo funcionalidades para:

- Cadastro e edição de produtos
- Controle de estoque com movimentações de entrada e saída
- Histórico completo de movimentações
- Alertas de baixo estoque
- Interface responsiva e intuitiva

## 🚀 Tecnologias Utilizadas

- **Angular 17** - Framework principal
- **Angular Material** - Biblioteca de componentes UI
- **TypeScript** - Linguagem de programação
- **RxJS** - Programação reativa
- **SCSS** - Pré-processador CSS
- **Reactive Forms** - Formulários reativos

## 📁 Estrutura do Projeto

```
app/src/
├── app/
│   ├── material/                 # Módulo do Angular Material
│   ├── shared/                   # Módulo compartilhado
│   │   ├── components/           # Componentes reutilizáveis
│   │   ├── models/              # Interfaces e tipos
│   │   └── services/            # Serviços da aplicação
│   ├── produtos/                # Módulo de produtos
│   │   └── components/          # Componentes específicos
│   ├── movimentacoes/           # Módulo de movimentações
│   │   └── components/          # Componentes específicos
│   ├── app-routing.module.ts    # Configuração de rotas
│   ├── app.component.*          # Componente raiz
│   └── app.module.ts            # Módulo principal
├── environments/                # Configurações de ambiente
├── styles.scss                  # Estilos globais
├── index.html                   # Página principal
└── main.ts                      # Bootstrap da aplicação
```

## ✨ Funcionalidades

### 📦 Gestão de Produtos

- **Lista de Produtos**: Visualização em tabela com filtros
- **Cadastro**: Formulário para criação de novos produtos
- **Edição**: Atualização de dados existentes
- **Ativação/Desativação**: Controle de status dos produtos
- **Filtros**: Busca por nome e filtro de baixo estoque

### 📊 Controle de Estoque

- **Movimentações**: Registro de entradas e saídas
- **Preview**: Visualização do estoque após movimentação
- **Validações**: Impedimento de saídas maiores que estoque atual
- **Observações**: Campo opcional para detalhes da movimentação

### 📈 Histórico

- **Consulta Completa**: Todas as movimentações registradas
- **Filtros Avançados**: Por produto e tipo de movimentação
- **Ordenação**: Por data (mais recentes primeiro)

### 🎨 Interface

- **Design Responsivo**: Adaptável a diferentes tamanhos de tela
- **Material Design**: Seguindo as diretrizes do Google
- **Feedback Visual**: Snackbars para ações e erros
- **Loading States**: Indicadores de carregamento
- **Confirmações**: Diálogos para ações críticas

## 🛠️ Instalação e Execução

### Pré-requisitos

- Node.js (versão 18 ou superior)
- npm ou yarn
- Angular CLI

### Passos

1. **Clone o repositório**
```bash
git clone <url-do-repositorio>
cd mini-estoque/app
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure a API**
Edite o arquivo `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api' // URL da sua API
};
```

4. **Execute a aplicação**
```bash
npm start
```

5. **Acesse no navegador**
```
http://localhost:4200
```

## 🏗️ Arquitetura

### Módulos

- **AppModule**: Módulo principal da aplicação
- **MaterialModule**: Centraliza imports do Angular Material
- **SharedModule**: Componentes, serviços e utilitários compartilhados
- **ProdutosModule**: Funcionalidades relacionadas a produtos
- **MovimentacoesModule**: Funcionalidades de movimentação e histórico

### Padrões Utilizados

- **Lazy Loading**: Carregamento sob demanda dos módulos
- **Reactive Forms**: Formulários reativos com validação
- **Observable Pattern**: Uso extensivo de RxJS
- **Component Communication**: Comunicação via serviços e observables
- **Error Handling**: Tratamento centralizado de erros

## 🧩 Componentes

### Shared Components

#### LoadingSpinnerComponent
Componente de loading reutilizável.

#### ConfirmDialogComponent
Diálogo de confirmação para ações críticas.

### Produtos Components

#### ProdutosListComponent
- Lista produtos em tabela
- Filtros por nome e baixo estoque
- Ações: editar, movimentar, ativar/desativar

#### ProdutoFormComponent
- Formulário reativo para criar/editar produtos
- Validações de campos obrigatórios
- Reutilizado para criação e edição

### Movimentações Components

#### MovimentarEstoqueComponent
- Seleção de produto
- Escolha do tipo de movimentação
- Preview do estoque após movimentação
- Validações de estoque

#### HistoricoComponent
- Tabela de movimentações
- Filtros por produto e tipo
- Ordenação por data

## 🔧 Serviços

### ProdutosService
```typescript
- list(): Observable<Produto[]>
- getById(id: number): Observable<Produto>
- create(produto: ProdutoCreateRequest): Observable<Produto>
- update(id: number, produto: ProdutoUpdateRequest): Observable<Produto>
- delete(id: number): Observable<void>
- toggleStatus(id: number): Observable<Produto>
```

### MovimentacoesService
```typescript
- list(produtoId?: number, tipo?: TipoMovimentacao): Observable<Movimentacao[]>
- create(movimentacao: MovimentacaoCreateRequest): Observable<Movimentacao>
```

## 📊 Modelos de Dados

### Produto
```typescript
interface Produto {
  id?: number;
  nome: string;
  categoria: string;
  estoqueAtual: number;
  estoqueMinimo: number;
  ativo: boolean;
  createdAt?: string;
  updatedAt?: string;
}
```

### Movimentação
```typescript
interface Movimentacao {
  id?: number;
  produtoId: number;
  produtoNome?: string;
  tipo: TipoMovimentacao;
  quantidade: number;
  observacao?: string;
  data: string;
  createdAt?: string;
}

enum TipoMovimentacao {
  ENTRADA = 'ENTRADA',
  SAIDA = 'SAIDA'
}
```

## 🛣️ Rotas

```typescript
const routes: Routes = [
  { path: '', redirectTo: '/produtos', pathMatch: 'full' },
  { path: 'produtos', loadChildren: () => import('./produtos/produtos.module') },
  { path: 'produtos/novo', component: ProdutoFormComponent },
  { path: 'produtos/:id/editar', component: ProdutoFormComponent },
  { path: 'movimentar', component: MovimentarEstoqueComponent },
  { path: 'historico', component: HistoricoComponent }
];
```

## ⚙️ Configuração da API

### Environment Files

**Development** (`environment.ts`):
```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api'
};
```

**Production** (`environment.prod.ts`):
```typescript
export const environment = {
  production: true,
  apiBaseUrl: 'https://api.miniestoque.com/api'
};
```

### Endpoints Esperados

- `GET /produtos` - Lista produtos
- `GET /produtos/:id` - Busca produto por ID
- `POST /produtos` - Cria produto
- `PUT /produtos/:id` - Atualiza produto
- `DELETE /produtos/:id` - Remove produto (soft delete)
- `PATCH /produtos/:id/toggle-status` - Alterna status do produto
- `GET /movimentacoes` - Lista movimentações (com filtros opcionais)
- `POST /movimentacoes` - Cria movimentação

## 🎨 Customização

### Temas
O projeto utiliza o tema `indigo-pink` do Angular Material. Para alterar:

1. Edite `src/styles.scss`
2. Importe um tema diferente ou crie um customizado

### Estilos
- Estilos globais em `src/styles.scss`
- Estilos de componente em arquivos `.scss` específicos
- Variáveis CSS customizadas disponíveis

## 📱 Responsividade

O sistema é totalmente responsivo, adaptando-se a:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (< 768px)

### Breakpoints Principais
- Reorganização de filtros em telas menores
- Tabelas com scroll horizontal
- Botões em stack vertical no mobile
- Formulários adaptáveis

## 🔍 Validações

### Formulário de Produto
- Nome: obrigatório, mínimo 2 caracteres
- Categoria: obrigatória
- Estoque Mínimo: obrigatório, valor >= 0

### Formulário de Movimentação
- Produto: obrigatório
- Tipo: obrigatório
- Quantidade: obrigatória, valor > 0
- Validação especial: saída não pode exceder estoque atual

## 🚨 Tratamento de Erros

- Interceptação de erros HTTP
- Mensagens de feedback via MatSnackBar
- Tratamento específico para erro 409 (conflito de estoque)
- Loading states durante requisições

## 🔄 Estados de Loading

- Spinner global para carregamento de dados
- Desabilitação de botões durante submissão
- Indicadores visuais em ações assíncronas

## 📋 Próximas Melhorias

- [ ] Paginação nas tabelas
- [ ] Exportação de relatórios
- [ ] Gráficos de movimentação
- [ ] Notificações push
- [ ] Modo offline
- [ ] Testes unitários e e2e
- [ ] PWA (Progressive Web App)

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo LICENSE para mais detalhes.