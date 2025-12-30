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