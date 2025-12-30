# Guia de Início Rápido - Mini Estoque

## Bem-vindo ao Mini Estoque!

Este guia irá ajudá-lo a configurar e executar o sistema Mini Estoque em poucos minutos.

## 🚀 Início Rápido

### 1. Pré-requisitos

Certifique-se de ter instalado:

- **Node.js** (versão 18 ou superior) - [Download](https://nodejs.org/)
- **npm** (vem com Node.js) ou **yarn**
- **Git** - [Download](https://git-scm.com/)

### 2. Verificar Instalação

```bash
# Verificar versões
node --version    # deve ser >= 18.0.0
npm --version     # deve ser >= 8.0.0
git --version
```

### 3. Clonar o Projeto

```bash
git clone <url-do-repositorio>
cd mini-estoque/app
```

### 4. Instalar Dependências

```bash
# Usando npm
npm install

# Ou usando yarn
yarn install
```

### 5. Configurar Ambiente

Edite o arquivo `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api' // URL da sua API
};
```

### 6. Executar a Aplicação

```bash
# Iniciar servidor de desenvolvimento
npm start

# Ou
ng serve
```

### 7. Acessar no Navegador

Abra seu navegador e acesse: `http://localhost:4200`

## 📱 Primeira Utilização

### Navegação Principal

O sistema possui 3 seções principais:

1. **Produtos** - Gerenciar produtos do estoque
2. **Movimentar** - Registrar entradas e saídas
3. **Histórico** - Consultar movimentações

### Fluxo Básico de Uso

#### 1. Cadastrar um Produto

1. Clique em **"Produtos"** no menu
2. Clique no botão **"Novo Produto"**
3. Preencha os dados:
   - Nome (obrigatório)
   - Categoria (obrigatória)
   - Estoque Mínimo (obrigatório, >= 0)
   - Status Ativo (toggle)
4. Clique em **"Criar Produto"**

#### 2. Movimentar Estoque

1. Clique em **"Movimentar"** no menu
2. Selecione o produto
3. Escolha o tipo: **Entrada** ou **Saída**
4. Digite a quantidade
5. Adicione observação (opcional)
6. Verifique o preview do estoque
7. Clique em **"Confirmar Movimentação"**

#### 3. Consultar Histórico

1. Clique em **"Histórico"** no menu
2. Use os filtros para refinar a busca:
   - Por produto específico
   - Por tipo de movimentação
3. Visualize todas as movimentações ordenadas por data

## 🎯 Funcionalidades Principais

### Lista de Produtos

- ✅ **Busca em tempo real** por nome
- ✅ **Filtro de baixo estoque** (toggle)
- ✅ **Indicadores visuais** para status e estoque
- ✅ **Ações rápidas**: editar, movimentar, ativar/desativar

### Formulário de Produto

- ✅ **Validações em tempo real**
- ✅ **Categorias pré-definidas**
- ✅ **Reutilização** para criar e editar
- ✅ **Feedback visual** de erros

### Movimentação de Estoque

- ✅ **Preview do estoque** após movimentação
- ✅ **Validação de estoque** insuficiente
- ✅ **Informações detalhadas** do produto
- ✅ **Campo de observação** opcional

### Histórico de Movimentações

- ✅ **Filtros combinados** (produto + tipo)
- ✅ **Ordenação por data** (mais recentes primeiro)
- ✅ **Indicadores visuais** para tipos de movimentação
- ✅ **Informações completas** de cada movimentação

## 🔧 Comandos Úteis

### Desenvolvimento

```bash
# Iniciar servidor de desenvolvimento
npm start
# ou
ng serve

# Iniciar com porta específica
ng serve --port 4300

# Iniciar e abrir no navegador
ng serve --open
```

### Build

```bash
# Build de desenvolvimento
ng build

# Build de produção
ng build --configuration production

# Build com análise de bundle
ng build --stats-json
```

### Testes (quando implementados)

```bash
# Executar testes unitários
ng test

# Executar testes e2e
ng e2e

# Executar testes com coverage
ng test --code-coverage
```

### Linting

```bash
# Verificar código
ng lint

# Corrigir automaticamente
ng lint --fix
```

## 🎨 Personalização

### Temas do Angular Material

O projeto usa o tema `indigo-pink`. Para alterar:

1. Edite `src/styles.scss`
2. Importe um tema diferente:

```scss
@import '@angular/material/prebuilt-themes/purple-green.css';
```

### Cores Personalizadas

```scss
// src/styles.scss
:root {
  --primary-color: #3f51b5;
  --accent-color: #ff4081;
  --warn-color: #f44336;
}
```

### Categorias de Produtos

Edite o array em `produto-form.component.ts`:

```typescript
categorias = [
  'Eletrônicos',
  'Roupas',
  'Casa e Jardim',
  'Sua Categoria Aqui'
];
```

## 🔍 Solução de Problemas

### Erro: "ng: command not found"

```bash
# Instalar Angular CLI globalmente
npm install -g @angular/cli
```

### Erro: "Cannot find module"

```bash
# Limpar cache e reinstalar
rm -rf node_modules package-lock.json
npm install
```

### Erro de CORS na API

Configure um proxy criando `proxy.conf.json`:

```json
{
  "/api/*": {
    "target": "http://localhost:3000",
    "secure": true,
    "changeOrigin": true
  }
}
```

Execute com:
```bash
ng serve --proxy-config proxy.conf.json
```

### Porta já em uso

```bash
# Usar porta diferente
ng serve --port 4300

# Ou matar processo na porta 4200
npx kill-port 4200
```

## 📚 Próximos Passos

### Aprender Mais

1. **Angular**: [Documentação Oficial](https://angular.io/docs)
2. **Angular Material**: [Guia de Componentes](https://material.angular.io/components)
3. **RxJS**: [Guia de Operadores](https://rxjs.dev/guide/operators)
4. **TypeScript**: [Handbook](https://www.typescriptlang.org/docs/)

### Expandir o Sistema

1. **Adicionar Autenticação**
   - Implementar login/logout
   - Guards de rota
   - JWT tokens

2. **Melhorar UX**
   - Adicionar paginação
   - Implementar busca avançada
   - Criar dashboards

3. **Performance**
   - Implementar PWA
   - Adicionar cache
   - Otimizar bundle

4. **Testes**
   - Testes unitários
   - Testes de integração
   - Testes E2E

### Contribuir

1. Fork o projeto
2. Crie uma branch para sua feature
3. Faça commit das mudanças
4. Abra um Pull Request

## 🆘 Suporte

### Documentação Adicional

- [README.md](./README.md) - Documentação completa
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Arquitetura do sistema
- [COMPONENTS-GUIDE.md](./COMPONENTS-GUIDE.md) - Guia de componentes
- [API-INTEGRATION.md](./API-INTEGRATION.md) - Integração com API
- [DEPLOYMENT.md](./DEPLOYMENT.md) - Guia de deploy

### Contato

- Abra uma issue no GitHub
- Consulte a documentação
- Verifique os logs do console do navegador

## ✅ Checklist de Verificação

Após seguir este guia, você deve conseguir:

- [ ] Executar `npm start` sem erros
- [ ] Acessar `http://localhost:4200`
- [ ] Ver a interface do Mini Estoque
- [ ] Navegar entre as páginas
- [ ] Ver mensagens de erro da API (se não estiver rodando)

Se algum item não funcionar, consulte a seção de **Solução de Problemas** ou a documentação adicional.

---

**Parabéns! 🎉** Você configurou com sucesso o Mini Estoque. Agora você pode começar a gerenciar seu estoque de forma eficiente!