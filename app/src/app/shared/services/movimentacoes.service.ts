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