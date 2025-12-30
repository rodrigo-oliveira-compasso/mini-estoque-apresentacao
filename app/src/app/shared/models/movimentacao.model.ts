export enum TipoMovimentacao {
  ENTRADA = 'ENTRADA',
  SAIDA = 'SAIDA'
}

export interface Movimentacao {
  id?: number;
  produtoId: number;
  produtoNome?: string;
  tipo: TipoMovimentacao;
  quantidade: number;
  observacao?: string;
  data: string;
  createdAt?: string;
}

export interface MovimentacaoCreateRequest {
  produtoId: number;
  tipo: TipoMovimentacao;
  quantidade: number;
  observacao?: string;
}