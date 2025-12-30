export interface Produto {
  id?: number;
  nome: string;
  categoria: string;
  estoqueAtual: number;
  estoqueMinimo: number;
  ativo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProdutoCreateRequest {
  nome: string;
  categoria: string;
  estoqueMinimo: number;
  ativo: boolean;
}

export interface ProdutoUpdateRequest extends ProdutoCreateRequest {
  id: number;
}