import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Alerta, DadosRegra, Notificacao, Regra } from './modelos';

@Injectable({ providedIn: 'root' })
export class Api {
  private readonly http = inject(HttpClient);

  alertas = () => this.http.get<Alerta[]>('/api/alertas');
  reconhecer = (id: number, responsavel: string) =>
    this.http.post<Alerta>(`/api/alertas/${id}/reconhecer`, { responsavel });
  resolver = (id: number) => this.http.post<Alerta>(`/api/alertas/${id}/resolver`, {});

  regras = () => this.http.get<Regra[]>('/api/regras');
  criarRegra = (dados: DadosRegra) => this.http.post<Regra>('/api/regras', dados);
  editarRegra = (id: number, dados: DadosRegra) => this.http.put<Regra>(`/api/regras/${id}`, dados);
  removerRegra = (id: number) => this.http.delete<void>(`/api/regras/${id}`);

  notificacoes = () => this.http.get<Notificacao[]>('/api/notificacoes');

  simulador = () => this.http.get<{ ativo: boolean; emailReal: boolean }>('/api/simulador');
  simular = () => this.http.post<{ gerados: number }>('/api/simulador', {});
}

export function mensagemDeErro(e: unknown): string {
  if (!(e instanceof HttpErrorResponse)) return 'Algo deu errado. Tente de novo.';
  if (e.status === 0 || e.status >= 500) return 'Sem resposta da API. Confira se ela está no ar.';
  const m = e.error?.message;
  return Array.isArray(m) ? m.join('. ') : (m ?? 'Não foi possível concluir.');
}
