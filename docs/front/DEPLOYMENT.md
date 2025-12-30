# Guia de Deploy - Mini Estoque Frontend

## Visão Geral

Este documento fornece instruções completas para fazer o deploy do frontend Angular do sistema Mini Estoque em diferentes ambientes.

## Pré-requisitos

### Ferramentas Necessárias

- **Node.js** (versão 18 ou superior)
- **npm** ou **yarn**
- **Angular CLI** (`npm install -g @angular/cli`)
- **Git** para controle de versão

### Verificação do Ambiente

```bash
# Verificar versões
node --version
npm --version
ng version

# Verificar se o projeto compila
ng build --configuration development
```

## Configurações de Ambiente

### Development

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api',
  enableLogging: true,
  cacheTimeout: 5 * 60 * 1000, // 5 minutos
  retryAttempts: 1
};
```

### Staging

```typescript
// src/environments/environment.staging.ts
export const environment = {
  production: false,
  apiBaseUrl: 'https://api-staging.miniestoque.com/api',
  enableLogging: true,
  cacheTimeout: 10 * 60 * 1000, // 10 minutos
  retryAttempts: 2
};
```

### Production

```typescript
// src/environments/environment.prod.ts
export const environment = {
  production: true,
  apiBaseUrl: 'https://api.miniestoque.com/api',
  enableLogging: false,
  cacheTimeout: 15 * 60 * 1000, // 15 minutos
  retryAttempts: 3
};
```

## Build para Produção

### Comando Básico

```bash
# Build de produção
ng build --configuration production

# Build com análise de bundle
ng build --configuration production --stats-json
npx webpack-bundle-analyzer dist/mini-estoque/stats.json
```

### Configurações de Build

```json
// angular.json - configuração de produção
"production": {
  "budgets": [
    {
      "type": "initial",
      "maximumWarning": "500kb",
      "maximumError": "1mb"
    },
    {
      "type": "anyComponentStyle",
      "maximumWarning": "2kb",
      "maximumError": "4kb"
    }
  ],
  "outputHashing": "all",
  "optimization": true,
  "sourceMap": false,
  "namedChunks": false,
  "extractLicenses": true,
  "vendorChunk": false,
  "buildOptimizer": true,
  "aot": true
}
```

### Otimizações de Build

```bash
# Build com otimizações máximas
ng build --configuration production \
  --optimization \
  --build-optimizer \
  --vendor-chunk=false \
  --source-map=false
```

## Deploy em Diferentes Plataformas

### 1. Netlify

#### Configuração Automática

```toml
# netlify.toml
[build]
  publish = "dist/mini-estoque"
  command = "npm run build:prod"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*.js"
  [headers.values]
    Cache-Control = "public, max-age=31536000"

[[headers]]
  for = "/*.css"
  [headers.values]
    Cache-Control = "public, max-age=31536000"

[[headers]]
  for = "/index.html"
  [headers.values]
    Cache-Control = "no-cache"
```

#### Deploy Manual

```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Build e deploy
npm run build:prod
netlify deploy --prod --dir=dist/mini-estoque
```

### 2. Vercel

#### Configuração

```json
// vercel.json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist/mini-estoque"
      }
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/index.html"
    }
  ],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        }
      ]
    }
  ]
}
```

#### Deploy

```bash
# Instalar Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### 3. Firebase Hosting

#### Configuração

```json
// firebase.json
{
  "hosting": {
    "public": "dist/mini-estoque",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(js|css)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=31536000"
          }
        ]
      },
      {
        "source": "index.html",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "no-cache, no-store, must-revalidate"
          }
        ]
      }
    ]
  }
}
```

#### Deploy

```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Login e inicializar
firebase login
firebase init hosting

# Build e deploy
npm run build:prod
firebase deploy --only hosting
```

### 4. AWS S3 + CloudFront

#### Script de Deploy

```bash
#!/bin/bash
# deploy-aws.sh

# Configurações
BUCKET_NAME="miniestoque-frontend"
DISTRIBUTION_ID="E1234567890123"
REGION="us-east-1"

# Build
echo "Building application..."
npm run build:prod

# Upload para S3
echo "Uploading to S3..."
aws s3 sync dist/mini-estoque/ s3://$BUCKET_NAME --delete --region $REGION

# Configurar cache headers
aws s3 cp s3://$BUCKET_NAME/index.html s3://$BUCKET_NAME/index.html \
  --metadata-directive REPLACE \
  --cache-control "no-cache, no-store, must-revalidate" \
  --region $REGION

# Invalidar CloudFront
echo "Invalidating CloudFront..."
aws cloudfront create-invalidation \
  --distribution-id $DISTRIBUTION_ID \
  --paths "/*"

echo "Deploy completed!"
```

#### Configuração do Bucket S3

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::miniestoque-frontend/*"
    }
  ]
}
```

### 5. Nginx (Servidor Próprio)

#### Configuração do Nginx

```nginx
# /etc/nginx/sites-available/miniestoque
server {
    listen 80;
    server_name miniestoque.com www.miniestoque.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name miniestoque.com www.miniestoque.com;

    # SSL Configuration
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Root directory
    root /var/www/miniestoque;
    index index.html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Angular routing
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy (opcional)
    location /api/ {
        proxy_pass http://localhost:3000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### Script de Deploy

```bash
#!/bin/bash
# deploy-nginx.sh

# Configurações
SERVER_USER="deploy"
SERVER_HOST="miniestoque.com"
DEPLOY_PATH="/var/www/miniestoque"

# Build
echo "Building application..."
npm run build:prod

# Upload via rsync
echo "Uploading files..."
rsync -avz --delete dist/mini-estoque/ $SERVER_USER@$SERVER_HOST:$DEPLOY_PATH

# Restart nginx (se necessário)
ssh $SERVER_USER@$SERVER_HOST "sudo systemctl reload nginx"

echo "Deploy completed!"
```

## Docker

### Dockerfile Multi-stage

```dockerfile
# Build stage
FROM node:18-alpine AS build

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build:prod

# Production stage
FROM nginx:alpine

# Copy custom nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Copy built app
COPY --from=build /app/dist/mini-estoque /usr/share/nginx/html

# Add non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S angular -u 1001

# Change ownership
RUN chown -R angular:nodejs /usr/share/nginx/html
RUN chown -R angular:nodejs /var/cache/nginx

USER angular

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### Nginx Config para Docker

```nginx
# nginx.conf
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    sendfile on;
    keepalive_timeout 65;

    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    server {
        listen 80;
        server_name localhost;
        root /usr/share/nginx/html;
        index index.html;

        location / {
            try_files $uri $uri/ /index.html;
        }

        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
}
```

### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  frontend:
    build: .
    ports:
      - "80:80"
    environment:
      - NODE_ENV=production
    restart: unless-stopped
    
  # Se incluir backend
  backend:
    image: miniestoque-api:latest
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:pass@db:5432/miniestoque
    depends_on:
      - db
    restart: unless-stopped

  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=miniestoque
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

volumes:
  postgres_data:
```

## CI/CD Pipeline

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    
    steps:
    - name: Checkout code
      uses: actions/checkout@v3

    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'

    - name: Install dependencies
      run: npm ci

    - name: Run tests
      run: npm run test:ci

    - name: Build application
      run: npm run build:prod

    - name: Deploy to Netlify
      uses: nwtgck/actions-netlify@v2.0
      with:
        publish-dir: './dist/mini-estoque'
        production-branch: main
        github-token: ${{ secrets.GITHUB_TOKEN }}
        deploy-message: "Deploy from GitHub Actions"
      env:
        NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
        NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

### GitLab CI

```yaml
# .gitlab-ci.yml
stages:
  - build
  - test
  - deploy

variables:
  NODE_VERSION: "18"

cache:
  paths:
    - node_modules/

build:
  stage: build
  image: node:$NODE_VERSION
  script:
    - npm ci
    - npm run build:prod
  artifacts:
    paths:
      - dist/
    expire_in: 1 hour

test:
  stage: test
  image: node:$NODE_VERSION
  script:
    - npm ci
    - npm run test:ci
    - npm run lint

deploy_production:
  stage: deploy
  image: node:$NODE_VERSION
  script:
    - npm install -g netlify-cli
    - netlify deploy --prod --dir=dist/mini-estoque --auth=$NETLIFY_AUTH_TOKEN --site=$NETLIFY_SITE_ID
  only:
    - main
  environment:
    name: production
    url: https://miniestoque.netlify.app
```

## Monitoramento e Logs

### Error Tracking (Sentry)

```typescript
// src/main.ts
import * as Sentry from "@sentry/angular";

if (environment.production) {
  Sentry.init({
    dsn: "YOUR_SENTRY_DSN",
    environment: "production",
    tracesSampleRate: 0.1,
  });
}
```

### Analytics (Google Analytics)

```typescript
// src/app/app.module.ts
import { GoogleAnalyticsService } from 'ngx-google-analytics';

@NgModule({
  imports: [
    GoogleAnalyticsModule.forRoot('GA_MEASUREMENT_ID')
  ]
})
```

### Performance Monitoring

```typescript
// src/app/app.component.ts
import { NavigationEnd, Router } from '@angular/router';

constructor(private router: Router) {
  this.router.events.pipe(
    filter(event => event instanceof NavigationEnd)
  ).subscribe((event: NavigationEnd) => {
    // Track page views
    gtag('config', 'GA_MEASUREMENT_ID', {
      page_path: event.urlAfterRedirects
    });
  });
}
```

## Otimizações de Performance

### Service Worker (PWA)

```bash
# Adicionar PWA
ng add @angular/pwa
```

```typescript
// src/app/app.module.ts
import { ServiceWorkerModule } from '@angular/service-worker';

@NgModule({
  imports: [
    ServiceWorkerModule.register('ngsw-worker.js', {
      enabled: environment.production,
      registrationStrategy: 'registerWhenStable:30000'
    })
  ]
})
```

### Lazy Loading

```typescript
// Já implementado no projeto
const routes: Routes = [
  {
    path: 'produtos',
    loadChildren: () => import('./produtos/produtos.module').then(m => m.ProdutosModule)
  }
];
```

### Bundle Analysis

```bash
# Analisar bundle
npm run build:prod -- --stats-json
npx webpack-bundle-analyzer dist/mini-estoque/stats.json
```

## Segurança

### Content Security Policy

```html
<!-- src/index.html -->
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline'; 
               style-src 'self' 'unsafe-inline' fonts.googleapis.com; 
               font-src 'self' fonts.gstatic.com; 
               img-src 'self' data:; 
               connect-src 'self' https://api.miniestoque.com;">
```

### Environment Variables

```bash
# .env (não committar)
NETLIFY_AUTH_TOKEN=your_token
NETLIFY_SITE_ID=your_site_id
SENTRY_DSN=your_sentry_dsn
GA_MEASUREMENT_ID=your_ga_id
```

## Troubleshooting

### Problemas Comuns

#### 1. Erro de Rota 404

**Problema**: Rotas do Angular não funcionam após refresh
**Solução**: Configurar redirecionamento no servidor

```nginx
# Nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

#### 2. CORS Error

**Problema**: Erro de CORS ao acessar API
**Solução**: Configurar proxy ou CORS no backend

```json
// proxy.conf.json
{
  "/api/*": {
    "target": "http://localhost:3000",
    "secure": true,
    "changeOrigin": true
  }
}
```

#### 3. Bundle Size Too Large

**Problema**: Bundle muito grande
**Solução**: Analisar e otimizar

```bash
# Analisar bundle
ng build --stats-json
npx webpack-bundle-analyzer dist/stats.json

# Otimizações
ng build --optimization --build-optimizer
```

### Logs de Deploy

```bash
# Verificar logs do Netlify
netlify logs

# Verificar logs do Vercel
vercel logs

# Verificar logs do Firebase
firebase functions:log
```

## Checklist de Deploy

### Pré-Deploy

- [ ] Testes passando
- [ ] Build sem erros
- [ ] Variáveis de ambiente configuradas
- [ ] URLs da API atualizadas
- [ ] Bundle size dentro do limite
- [ ] Performance testada

### Pós-Deploy

- [ ] Site acessível
- [ ] Todas as rotas funcionando
- [ ] API conectando corretamente
- [ ] Formulários funcionando
- [ ] Responsividade testada
- [ ] Performance verificada
- [ ] Monitoramento ativo

### Rollback Plan

```bash
# Netlify
netlify rollback

# Vercel
vercel rollback

# Manual
git revert <commit-hash>
git push origin main
```